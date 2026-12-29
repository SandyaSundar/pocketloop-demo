/** Profile model and the rules behind the "Personalize your campus loop" screen. */

export interface Profile {
  fullName: string;
  campusZone: string | null;
  dropPoint: string | null;
  diet: string | null;
  cuisineTags: string[];
  weeklyBudget: number;
  setupCompleted: boolean;
}

export const BUDGET_MIN = 500;
export const BUDGET_MAX = 3000;
export const BUDGET_STEP = 50;
export const BUDGET_DEFAULT = 1200;
/** Typical cost of one pooled meal, used for the "pooled meals" estimate. */
const POOLED_MEAL_COST = 240;

export const CAMPUS_ZONES = [
  {
    label: "Saveetha Engineering College — Thandalam Main Campus",
    college: "Saveetha Engineering College",
  },
  { label: "Saveetha Medical & Dental Campus", college: "Saveetha Medical & Dental College" },
  { label: "Saveetha Hostel Block A–D", college: "Saveetha Engineering College" },
] as const;

/** The campus gates orders are dropped at; the labels match the gates the backend knows. */
export const DROP_POINTS = [
  { label: "Main Gate Drop Bay", icon: "apartment" },
  { label: "Boys Hostel Gate Drop", icon: "domain" },
  { label: "Girls Hostel Gate Drop", icon: "domain" },
  { label: "Block-C Bus Bay", icon: "menu_book" },
] as const;

export const DIETS = [
  { label: "Veg", icon: "eco" },
  { label: "Non-Veg", icon: "lunch_dining" },
  { label: "Eggetarian", icon: "egg" },
  { label: "Jain", icon: "spa" },
] as const;

export const CUISINE_TAGS = [
  "Medium Spice",
  "High-Protein Bowls",
  "South Indian",
  "North Indian Combos",
  "Late-Night Wraps",
] as const;

/** Keeps a weekly budget inside ₹500–₹3,000, on ₹50 steps. */
export function clampBudget(value: number): number {
  if (!Number.isFinite(value)) return BUDGET_DEFAULT;
  const stepped = Math.round(value / BUDGET_STEP) * BUDGET_STEP;
  return Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, stepped));
}

/** "~₹171 / day • ~5 pooled meals" for a weekly budget. */
export function budgetEstimate(weeklyBudget: number): string {
  const perDay = Math.round(weeklyBudget / 7);
  const meals = Math.round(weeklyBudget / POOLED_MEAL_COST);
  return `~₹${perDay.toLocaleString("en-IN")} / day • ~${meals} pooled meals`;
}

/** "aarav.mehta@saveetha.ac.in" -> "Aarav Mehta". */
export function nameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  return local
    .split(/[._\-+\d]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

export function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.charAt(0) ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.charAt(0) ?? "") : "";
  return (first + last).toUpperCase();
}

export function collegeOf(campusZone: string | null): string {
  return CAMPUS_ZONES.find((zone) => zone.label === campusZone)?.college ?? CAMPUS_ZONES[0].college;
}
