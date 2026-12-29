import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { MaterialIcon } from "@/components/common/MaterialIcon";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { signOut } from "@/features/account/google-auth";
import { cn } from "@/lib/utils";

import { useAuth } from "../auth-context";
import { profileQueryOptions, profileRepository } from "../data/profile.repository";
import {
  BUDGET_DEFAULT,
  BUDGET_MAX,
  BUDGET_MIN,
  BUDGET_STEP,
  CAMPUS_ZONES,
  CUISINE_TAGS,
  DIETS,
  DROP_POINTS,
  budgetEstimate,
  clampBudget,
  collegeOf,
  initialsOf,
  nameFromEmail,
  type Profile,
} from "../profile";
import { AccountBrand } from "./AccountBrand";

const CARD =
  "flex flex-col gap-3 rounded-2xl border border-pocket-border bg-background p-3.5 shadow-xs";
const ICON_TILE =
  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-pocket-border bg-promo";
const FIELD_LABEL = "font-display text-[12px] font-bold";

export function PersonalizeScreen() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const profileQuery = useQuery({
    ...profileQueryOptions(user?.id ?? ""),
    enabled: user !== null,
  });

  const [form, setForm] = useState<Profile | null>(null);
  const [budgetText, setBudgetText] = useState(String(BUDGET_DEFAULT));

  // Signed-out visitors register or sign in first.
  useEffect(() => {
    if (ready && !user) void navigate({ to: "/auth", replace: true });
  }, [ready, user, navigate]);

  // Fill the form once, from the saved profile or sensible starting choices.
  useEffect(() => {
    if (form || !user || !profileQuery.isSuccess) return;
    const saved = profileQuery.data;
    const budget = clampBudget(saved?.weeklyBudget ?? BUDGET_DEFAULT);
    setForm({
      fullName: saved?.fullName || user.name || nameFromEmail(user.email ?? ""),
      campusZone: saved?.campusZone ?? CAMPUS_ZONES[0].label,
      dropPoint: saved?.dropPoint ?? DROP_POINTS[0].label,
      diet: saved?.diet ?? DIETS[0].label,
      cuisineTags: saved?.cuisineTags ?? [],
      weeklyBudget: budget,
      setupCompleted: saved?.setupCompleted ?? false,
    });
    setBudgetText(String(budget));
  }, [form, user, profileQuery.isSuccess, profileQuery.data]);

  const save = useMutation({
    mutationFn: (profile: Profile) => profileRepository.saveProfile(user?.id ?? "", profile),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Your campus loop is set up!");
      void navigate({ to: "/" });
    },
    onError: () => toast.error("Couldn't save your setup. Try again."),
  });

  if (!user || !form) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-pocket px-4 text-center">
        {profileQuery.isError ? (
          <div className="flex flex-col items-center gap-3">
            <p className="font-display text-headline-sm">Couldn't load your profile</p>
            <button
              type="button"
              onClick={() => void profileQuery.refetch()}
              className="rounded-base bg-primary px-3 py-1.5 text-label-lg text-primary-foreground"
            >
              Try again
            </button>
          </div>
        ) : (
          <p className="text-body-md text-muted-foreground">Loading your profile…</p>
        )}
      </div>
    );
  }

  const update = (patch: Partial<Profile>) => setForm({ ...form, ...patch });
  const setBudget = (value: number) => {
    const budget = clampBudget(value);
    update({ weeklyBudget: budget });
    setBudgetText(String(budget));
  };
  const toggleTag = (tag: string) =>
    update({
      cuisineTags: form.cuisineTags.includes(tag)
        ? form.cuisineTags.filter((existing) => existing !== tag)
        : [...form.cuisineTags, tag],
    });

  const initials = initialsOf(form.fullName);
  const college = collegeOf(form.campusZone);

  return (
    <div className="flex min-h-screen flex-col bg-linear-to-br from-pocket via-promo to-coin-card-from text-foreground">
      <header className="sticky top-0 z-30 w-full border-b border-pocket-border/70 bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-md items-center justify-between gap-2 px-3 py-2.5 lg:max-w-2xl">
          <AccountBrand />
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted-foreground font-display text-[10px] font-bold text-primary-foreground">
              {initials}
              <span className="absolute -right-0.5 -bottom-0.5 flex h-3 w-3 items-center justify-center rounded-full border border-background bg-primary">
                <MaterialIcon name="verified" className="text-[8px] text-primary-foreground" />
              </span>
            </span>
            <div className="hidden min-w-0 min-[380px]:block">
              <p className="max-w-28 truncate font-display text-[11px] leading-tight font-bold">
                {form.fullName}
              </p>
              <p className="max-w-28 truncate text-[9px] leading-tight text-muted-foreground">
                {college}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-3.5 px-3.5 py-4 lg:max-w-2xl">
        <section className="flex flex-col gap-1">
          <h1 className="font-display text-[22px] leading-tight font-extrabold tracking-tight">
            Personalize your <span className="text-primary">campus loop</span>
          </h1>
          <p className="text-[12.5px] leading-snug text-muted-foreground">
            Set up your preferences to unlock 15-min campus pooled deliveries, student-exclusive
            discounts, and use coins at dineout.
          </p>
        </section>

        <section className={CARD}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className={ICON_TILE}>
                <MaterialIcon name="verified_user" className="text-[18px] text-primary" />
              </span>
              <h2 className="font-display text-[14.5px] leading-tight font-bold">
                Account Verification
              </h2>
            </div>
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-veg/25 px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap text-veg">
              <MaterialIcon name="check" className="text-[12px]" />
              Verified Student
            </span>
          </div>
          <div className="flex flex-col gap-2.5 rounded-xl border border-pocket-border bg-pocket/70 p-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted-foreground font-display text-[12px] font-bold text-primary-foreground">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-[13.5px] leading-tight font-bold">
                  {form.fullName}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] leading-tight text-muted-foreground">
                  <MaterialIcon name="school" className="text-[12px]" />
                  {college}
                </p>
              </div>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div className="flex min-w-0 flex-col gap-1 text-[11px] leading-tight text-muted-foreground">
                <p className="flex min-w-0 items-center gap-1.5">
                  <MaterialIcon name="mail" className="shrink-0 text-[13px]" />
                  <span className="truncate">{user.email}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <MaterialIcon name="check_circle" className="shrink-0 text-[13px] text-veg" />
                  Student account • {college}
                </p>
              </div>
              <MaterialIcon
                name="badge"
                className="shrink-0 text-[20px] text-muted-foreground/70"
              />
            </div>
          </div>
        </section>

        <section className={CARD}>
          <div className="flex items-start gap-2.5">
            <span className={cn(ICON_TILE, "mt-0.5")}>
              <MaterialIcon name="location_on" className="text-[18px] text-primary" />
            </span>
            <div>
              <h2 className="font-display text-[14.5px] leading-tight font-bold">
                Campus &amp; Drop Point
              </h2>
              <p className="mt-0.5 text-[11px] leading-snug text-balance text-muted-foreground">
                Where your 15-min gate pools arrive • Save 20+ mins waiting
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="campus-zone" className={FIELD_LABEL}>
              Select College / Campus Zone
            </label>
            <Select
              value={form.campusZone ?? CAMPUS_ZONES[0].label}
              onValueChange={(campusZone) => update({ campusZone })}
            >
              <SelectTrigger id="campus-zone" className="h-auto rounded-xl py-2 text-[12px]">
                <span className="flex min-w-0 items-center gap-1.5">
                  <MaterialIcon
                    name="location_on"
                    className="shrink-0 text-[16px] text-muted-foreground"
                  />
                  <span className="truncate">
                    <SelectValue />
                  </span>
                </span>
              </SelectTrigger>
              <SelectContent>
                {CAMPUS_ZONES.map((zone) => (
                  <SelectItem key={zone.label} value={zone.label} className="text-[12px]">
                    {zone.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className={FIELD_LABEL}>Default Hostel / Gate Drop Point</p>
            <div className="grid grid-cols-2 gap-2">
              {DROP_POINTS.map((point) => {
                const active = form.dropPoint === point.label;
                return (
                  <button
                    key={point.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update({ dropPoint: point.label })}
                    className={cn(
                      "flex items-center justify-between gap-1 rounded-xl border px-2 py-2 text-[11px] font-semibold transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground shadow-xs"
                        : "border-border bg-background hover:border-primary/50",
                    )}
                  >
                    <span className="inline-flex min-w-0 items-center gap-1">
                      <MaterialIcon
                        name={point.icon}
                        className={cn("shrink-0 text-[13px]", !active && "text-muted-foreground")}
                      />
                      <span className="truncate">{point.label}</span>
                    </span>
                    {active && (
                      <MaterialIcon name="check_circle" filled className="shrink-0 text-[13px]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-pocket-border/70 bg-pocket px-2.5 py-1.5">
            <MaterialIcon name="check" className="text-[13px] text-muted-foreground" />
            <p className="text-[11px] text-muted-foreground">Direct-to-gate pooled drop active</p>
          </div>
        </section>

        <section className={CARD}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className={ICON_TILE}>
                <MaterialIcon name="restaurant_menu" className="text-[18px] text-primary" />
              </span>
              <h2 className="font-display text-[13.5px] leading-tight font-bold">
                Food Preferences &amp; Budget
              </h2>
            </div>
            <span className="shrink-0 rounded-full border border-pocket-border bg-promo px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap text-promo-foreground">
              Tailored for You
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className={FIELD_LABEL}>Dietary Preference</p>
            <div className="flex flex-wrap items-center gap-1.5">
              {DIETS.map((diet) => {
                const active = form.diet === diet.label;
                return (
                  <button
                    key={diet.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => update({ diet: diet.label })}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] transition-colors",
                      active
                        ? "border-primary bg-primary font-semibold text-primary-foreground shadow-xs"
                        : "border-pocket-border bg-pocket font-medium hover:border-primary",
                    )}
                  >
                    <MaterialIcon
                      name={diet.icon}
                      className={cn("text-[13px]", !active && "text-muted-foreground")}
                    />
                    {diet.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className={FIELD_LABEL}>Spice &amp; Cuisine Tags</p>
            <div className="flex flex-wrap items-center gap-1.5">
              {CUISINE_TAGS.map((tag) => {
                const active = form.cuisineTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTag(tag)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[11px] transition-colors",
                      active
                        ? "border-primary bg-primary font-semibold text-primary-foreground"
                        : "border-pocket-border bg-pocket font-medium hover:border-primary",
                    )}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 rounded-xl border border-pocket-border bg-pocket/70 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className={FIELD_LABEL}>Weekly Food Budget Cap</p>
              <div className="flex shrink-0 items-center gap-1.5">
                <label
                  htmlFor="budget-input"
                  className="text-[10px] whitespace-nowrap text-muted-foreground"
                >
                  Manual:
                </label>
                <div className="inline-flex items-center rounded-lg border border-border bg-background px-2 py-0.5">
                  <span className="mr-0.5 font-display text-[12px] font-bold">₹</span>
                  <input
                    id="budget-input"
                    type="number"
                    inputMode="numeric"
                    min={BUDGET_MIN}
                    max={BUDGET_MAX}
                    step={BUDGET_STEP}
                    value={budgetText}
                    onChange={(e) => setBudgetText(e.target.value)}
                    onBlur={() => setBudget(Number(budgetText))}
                    className="w-14 border-0 bg-transparent p-0 font-display text-[12px] font-bold tabular-nums outline-hidden"
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Slider
                aria-label="Weekly Food Budget Cap"
                min={BUDGET_MIN}
                max={BUDGET_MAX}
                step={BUDGET_STEP}
                value={[form.weeklyBudget]}
                onValueChange={([value]) => setBudget(value ?? BUDGET_DEFAULT)}
              />
              <div className="flex items-center justify-between text-[10px] text-muted-foreground tabular-nums">
                <span>₹500 min</span>
                <span className="font-medium text-foreground">
                  {budgetEstimate(form.weeklyBudget)}
                </span>
                <span>₹3,000 max</span>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-lg border border-pocket-border bg-background p-2">
              <MaterialIcon name="lightbulb" className="mt-0.5 shrink-0 text-[15px] text-star" />
              <p className="text-[11px] leading-snug text-muted-foreground">
                Students on this budget save an average of ₹450/week through group pools!
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={save.isPending}
            onClick={() =>
              save.mutate({
                ...form,
                weeklyBudget: clampBudget(Number(budgetText)),
                setupCompleted: true,
              })
            }
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-linear-to-r from-primary to-star px-4 py-3 font-display text-[13.5px] font-bold text-primary-foreground shadow-md transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            {save.isPending ? "Saving…" : "Save & Complete Setup"}
            <MaterialIcon name="arrow_forward" className="text-[17px]" />
          </button>
        </section>

        <div className="mx-auto flex flex-wrap items-center justify-center gap-4 pb-4">
          <button
            type="button"
            onClick={() => void signOut("/")}
            className="inline-flex items-center gap-1 text-label-lg text-muted-foreground hover:text-foreground"
          >
            <MaterialIcon name="logout" className="text-[15px]" />
            Sign out
          </button>
        </div>
      </main>
    </div>
  );
}
