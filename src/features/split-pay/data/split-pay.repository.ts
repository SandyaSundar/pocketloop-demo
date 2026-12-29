import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import aarav from "@/assets/crew/crew-aarav.webp.asset.json";
import arjun from "@/assets/crew/crew-arjun.webp.asset.json";
import divya from "@/assets/crew/crew-divya.webp.asset.json";
import karthik from "@/assets/crew/crew-karthik.webp.asset.json";
import priya from "@/assets/crew/crew-priya.webp.asset.json";
import rohan from "@/assets/crew/crew-rohan.webp.asset.json";
import { catalogRepository } from "@/features/catalog/data/catalog.repository";
import { supabase } from "@/integrations/supabase/client";

import type { CrewMember, SplitBill } from "../types";

/** Data-access boundary for Crew Split & Pay. */
export interface SplitPayRepository {
  /** null when the restaurant doesn't exist or doesn't take dineout guests. */
  getSplitBill(restaurantId: string): Promise<SplitBill | null>;
  /** Records the signed-in student's share and spends their coins on it. */
  payShare(input: {
    restaurantId: string;
    billTotal: number;
    share: number;
    coins: number;
  }): Promise<{ paid: number; coinsLeft: number }>;
}

/**
 * The rest of the table. Bills are not shared between accounts yet, so the
 * crew around the student is a sample; only the student's own share is saved.
 */
const SAMPLE_CREW: CrewMember[] = [
  { id: "arjun", name: "Arjun V.", avatarUrl: arjun.url, coins: 100, paid: true, isHost: true },
  { id: "priya", name: "Priya S.", avatarUrl: priya.url, coins: 100, paid: true },
  { id: "karthik", name: "Karthik R.", avatarUrl: karthik.url, coins: 80, paid: true },
  { id: "divya", name: "Divya M.", avatarUrl: divya.url, coins: 80, paid: true },
  { id: "you", name: "You", avatarUrl: aarav.url, coins: 0, paid: false, isYou: true },
  { id: "rohan", name: "Rohan K.", avatarUrl: rohan.url, coins: 60, paid: false },
];

export const splitPayRepository: SplitPayRepository = {
  async getSplitBill(restaurantId) {
    const [venue, rows] = await Promise.all([
      catalogRepository.getVenue(restaurantId),
      catalogRepository.getDineoutVenues(),
    ]);
    const dineout = rows.find((row) => row.venue_id === restaurantId);
    if (!venue || !dineout) return null;
    return {
      restaurantId,
      restaurantName: venue.name,
      squadName: "Saveetha Squad",
      passCode: `DN-${venue.id.slice(-4).toUpperCase()}-PL`,
      when: "Tonight",
      areaLabel: `${venue.area} (${Number(venue.distance_km)} km)`,
      // The usual bill for four, scaled to the table of six.
      total: Math.round((dineout.avg_bill_for_4 * SAMPLE_CREW.length) / 4),
      coinLimit: dineout.max_coins,
      members: SAMPLE_CREW,
    };
  },
  async payShare({ restaurantId, billTotal, share, coins }) {
    const { data, error } = await supabase.rpc("pay_dineout_share", {
      p_venue: restaurantId,
      p_bill: billTotal,
      p_share: share,
      p_coins: coins,
    });
    if (error) throw new Error(error.message);
    const result = z.object({ paid: z.number(), coins: z.number() }).parse(data);
    return { paid: result.paid, coinsLeft: result.coins };
  },
};

export const splitBillQueryOptions = (restaurantId: string) =>
  queryOptions({
    queryKey: ["split-pay", restaurantId],
    queryFn: () => splitPayRepository.getSplitBill(restaurantId),
    staleTime: 60_000,
  });
