import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createUIMessageStreamResponse, streamText, toUIMessageStream, tool } from "ai";
import { z } from "zod";

import { MAX_MESSAGE_LENGTH, type AssistantMessage } from "@/features/assistant/types";
import { catalogRepository } from "@/features/catalog/data/catalog.repository";
import { dineoutRepository } from "@/features/dineout/data/dineout.repository";
import { menuRepository } from "@/features/menu/data/menu.repository";
import type { MenuDish } from "@/features/menu/types";
import { daysLeftInWeek } from "@/features/pocket/budget";
import { POOL_MIN_MEMBERS, POOL_SEATS } from "@/features/pool/rules";

/** Only the most recent turns are sent to the model. */
const HISTORY_LIMIT = 12;

const bodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        parts: z.array(z.looseObject({ type: z.string() })).max(20),
      }),
    )
    .min(1)
    .max(200),
});

const showMealsSchema = z.object({
  intro: z.string(),
  mealIds: z.array(z.string()).max(8),
});

type Turn = z.infer<typeof bodySchema>["messages"][number];

function turnText(turn: Turn, menu: MenuDish[]): string {
  return turn.parts
    .map((part) => {
      if (part.type === "text" && typeof part["text"] === "string") {
        return part["text"];
      }

      if (part.type !== "tool-show_meals") return "";

      const shown = showMealsSchema.safeParse(part["output"]);
      if (!shown.success) return "";

      const names = shown.data.mealIds
        .map((id) => menu.find((dish) => dish.id === id))
        .flatMap((dish) => (dish ? [`${dish.name} (₹${dish.price})`] : []));

      return `${shown.data.intro}\n[Meal cards shown: ${names.join(", ")}]`;
    })
    .filter(Boolean)
    .join("\n");
}

interface StudentContext {
  name: string;
  diet: string | null;
  tastes: string[];
  dropPoint: string | null;
  cap: number;
  spent: number;
  coins: number;
}

/** The signed-in student's own details, read on the server. */
async function loadStudent(request: Request): Promise<StudentContext | null> {
  try {
    const token = request.headers.get("authorization")?.replace(/^Bearer /, "");

    if (!token) return null;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: auth } = await supabaseAdmin.auth.getUser(token);

    if (!auth.user) return null;

    const userId = auth.user.id;

    const weekStart = new Date(Date.now() - (7 - daysLeftInWeek(new Date())) * 86_400_000);

    weekStart.setHours(0, 0, 0, 0);

    const since = weekStart.toISOString();

    const [profile, coins, orders, bills] = await Promise.all([
      supabaseAdmin
        .from("profiles")
        .select("full_name, diet, cuisine_tags, drop_point, weekly_budget")
        .eq("id", userId)
        .maybeSingle(),

      supabaseAdmin.rpc("coin_balance", { p_user: userId }),

      supabaseAdmin
        .from("orders")
        .select("total")
        .eq("user_id", userId)
        .neq("state", "CANCELLED")
        .gte("placed_at", since),

      supabaseAdmin
        .from("dineout_bills")
        .select("paid")
        .eq("user_id", userId)
        .gte("created_at", since),
    ]);

    return {
      name:
        profile.data?.full_name ||
        (auth.user.user_metadata?.["full_name"] as string | undefined) ||
        "",
      diet: profile.data?.diet ?? null,
      tastes: profile.data?.cuisine_tags ?? [],
      dropPoint: profile.data?.drop_point ?? null,
      cap: profile.data?.weekly_budget ?? 1200,
      spent:
        (orders.data ?? []).reduce((sum, row) => sum + row.total, 0) +
        (bills.data ?? []).reduce((sum, row) => sum + row.paid, 0),
      coins: coins.data ?? 0,
    };
  } catch (error) {
    console.error("Assistant could not load the student's details", error);
    return null;
  }
}

/** Pools that are open right now, with how many students are in each. */
async function loadOpenPools(): Promise<string[]> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: pools } = await supabaseAdmin
      .from("pools")
      .select("id, code, cluster_id, closes_at, gates(name)")
      .eq("state", "OPEN")
      .gt("closes_at", new Date().toISOString())
      .limit(20);

    if (!pools || pools.length === 0) return [];

    const { data: orders } = await supabaseAdmin
      .from("orders")
      .select("pool_id, user_id, venues(name)")
      .in(
        "pool_id",
        pools.map((pool) => pool.id),
      )
      .neq("state", "CANCELLED");

    return pools.map((pool) => {
      const mine = (orders ?? []).filter((order) => order.pool_id === pool.id);

      const students = new Set(mine.map((order) => order.user_id)).size;

      const places = [...new Set(mine.flatMap((order) => order.venues?.name ?? []))];

      const minutes = Math.max(
        1,
        Math.round((new Date(pool.closes_at).getTime() - Date.now()) / 60_000),
      );

      return `- Pool ${pool.code} at ${pool.gates?.name ?? "campus gate"}: ${students} of ${POOL_SEATS} students, closes in ${minutes} min, ordering from ${places.join(", ") || "nearby restaurants"}`;
    });
  } catch (error) {
    console.error("Assistant could not load open pools", error);
    return [];
  }
}

async function buildInstructions(menu: MenuDish[], request: Request) {
  const [student, pools, dineout, venues, coupons] = await Promise.all([
    loadStudent(request),
    loadOpenPools(),
    dineoutRepository.getDineoutFeed(),
    catalogRepository.getVenues(),
    catalogRepository.getCoupons(),
  ]);

  const menuLines = menu.map(
    (dish) =>
      `- id "${dish.id}": ${dish.name}, ₹${dish.price}, ${dish.isVeg ? "veg" : "non-veg"}, ${dish.restaurantName}, ${dish.etaMinutes} min`,
  );

  const venueLines = venues.map(
    (venue) =>
      `- ${venue.name}, ${venue.area}, ${venue.cuisines.join("/")}, rated ${venue.rating}, about ${venue.prep_mins + venue.delivery_mins} min, ${venue.hours_summary}${venue.is_pool_eligible ? ", takes pool orders" : ""}${venue.offer_banner ? `, ${venue.offer_banner}` : ""}`,
  );

  const couponLines = coupons.map(
    (coupon) =>
      `- ${coupon.code}: ${coupon.description} Min order ₹${coupon.min_order}, up to ₹${coupon.max_discount} off${coupon.is_pool_only ? ", pooled orders only" : ""}${coupon.valid_days.length < 7 && coupon.valid_days.length > 0 ? `, ${coupon.valid_days.join("/")} only` : ""}`,
  );

  const dineoutLines = dineout.restaurants.map(
    (restaurant) =>
      `- ${restaurant.name}, ${restaurant.area}, ${restaurant.offerLabel}, ₹${restaurant.priceForTwo} for two, ${restaurant.coinNote ?? "no coins"}`,
  );

  const studentLines = student
    ? [
        `The student${student.name ? ` is ${student.name}` : ""}. Diet: ${student.diet ?? "not set"}. Likes: ${student.tastes.join(", ") || "not set"}. Drop point: ${student.dropPoint ?? "not set"}.`,
        `Weekly budget: ₹${student.spent} of ₹${student.cap} spent, ₹${Math.max(0, student.cap - student.spent)} left. Loop Coins: ${student.coins} (1 coin = ₹1, up to 100 per Dineout bill, Saturdays and Sundays only, bills of ₹200 or more).`,
        "Respect the student's diet unless they ask otherwise, and say when a pick would take them over the budget left.",
      ]
    : [
        "The student is not signed in, so you do not know their budget, coins or preferences. Assume a tight student budget and suggest signing in for budget and coin help.",
      ];

  return [
    "You are PocketLoop AI, a friendly assistant for students of Saveetha Engineering College, Thandalam, inside the PocketLoop app.",
    ...studentLines,

    `Batch pools: ${POOL_MIN_MEMBERS} to ${POOL_SEATS} students at the same gate ordering from the same area, 15-minute window, delivery fee split; with fewer than ${POOL_MIN_MEMBERS} the order is delivered at the normal fee. Coins: 5% back on food and essentials, 8% on pooled orders, at most 150 a week, valid 14 days.`,

    pools.length > 0
      ? "Pools open right now:"
      : "No pools are open right now; the student can start one.",

    ...pools,

    "Restaurants that deliver:",
    ...venueLines,

    "Dishes (student picks and bestsellers):",
    ...menuLines,

    "Coupons (one per food order):",
    ...couponLines,

    "Dineout restaurants:",
    ...dineoutLines,

    "Conversation rules:",
    "- Understand the student's latest message in the context of the previous conversation.",
    "- Resolve references such as 'the first one', 'that restaurant', or 'the previous option' using conversation history.",
    "- Do not repeat the same recommendations unnecessarily.",
    "- Ask a short clarification question if the request is ambiguous.",
    "- Recommend only food, restaurants and coupons listed above.",
    "- Never invent prices, offers or nutrition numbers.",
    "- If nothing fits, say so and offer the closest option.",
    "- Keep answers friendly, useful and concise.",

    "When recommending menu dishes, call show_meals once with a one or two sentence intro and the dish IDs, and write no other text. Otherwise answer in short plain text.",

    "You cannot place orders, take payments or join pools. The student does that with the buttons in the app.",
  ].join("\n");
}

function describeError(error: unknown): string {
  console.error("Gemini assistant request failed:", error);
  return "The assistant couldn't reply. Please try again.";
}

export async function handleChat(request: Request): Promise<Response> {
  if (Number(request.headers.get("content-length") ?? 0) > 300_000) {
    return new Response("This chat is too long. Start a new one.", {
      status: 413,
    });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return new Response("Invalid request.", { status: 400 });
  }

  if (!process.env["GEMINI_API_KEY"]) {
    console.error("GEMINI_API_KEY is not configured.");

    return new Response("AI assistant is not configured.", {
      status: 503,
    });
  }

  const menu = await menuRepository.getMenu();

  const turns = parsed.data.messages
    .slice(-HISTORY_LIMIT)
    .map((turn) => ({
      role: turn.role,
      text: turnText(turn, menu),
    }))
    .filter((turn) => turn.text);

  const last = turns.at(-1);

  if (last?.role !== "user" || last.text.length > MAX_MESSAGE_LENGTH) {
    return new Response("Invalid message.", { status: 400 });
  }

  // Preserve the actual user/assistant roles for Gemini conversation context.
  const messages = turns.map((turn) => ({
    role: turn.role,
    content:
      turn.role === "user" ? turn.text.slice(0, MAX_MESSAGE_LENGTH) : turn.text.slice(0, 2000),
  }));

  const instructions = await buildInstructions(menu, request);

  const gemini = createGoogleGenerativeAI({
    apiKey: process.env["GEMINI_API_KEY"],
  });

  const result = streamText({
    model: gemini(process.env["GEMINI_MODEL"] || "gemini-3.5-flash-lite"),

    system: instructions,
    messages,

    tools: {
      show_meals: tool({
        description: "Show meal cards the student can add to the cart or send to a pool.",

        inputSchema: showMealsSchema,

        execute: async (meals) => ({
          intro: meals.intro,
          mealIds: meals.mealIds.filter((id) => menu.some((dish) => dish.id === id)).slice(0, 8),
        }),
      }),
    },

    onError: ({ error }) => {
      console.error("Gemini generation error:", error);
    },
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      onError: describeError,
    }),
  });
}

