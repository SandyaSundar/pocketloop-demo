import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

/**
 * Shared reads of the public catalog (venues, menus, coupons, combos, shop
 * items). Feature repositories map these rows to their own screen models.
 */
export type VenueRow = Tables<"venues">;
export type MenuItemRow = Tables<"menu_items">;
export type CouponRow = Tables<"coupons">;
export type ComboRow = Tables<"combos">;
export type DineoutVenueRow = Tables<"dineout_venues">;
export type FeeTierRow = Tables<"fee_tiers">;
export type GateRow = Tables<"gates">;

export interface ShopItemRow {
  id: string;
  name: string;
  category: string;
  price: number;
  studentTag: string;
  earnCoins: boolean;
  demand: number;
  onHand: number;
}

/** The campus every screen is set in. */
export const CAMPUS = {
  id: "sec-thandalam",
  label: "Saveetha Engineering College - Thandalam",
  verified: true,
} as const;

/** The shop that serves students who have not chosen another gate. */
export const DEFAULT_POD = "pod_main_gate";

function unwrap<T>(result: { data: T | null; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  if (result.data === null) throw new Error("No data returned.");
  return result.data;
}

export const catalogRepository = {
  async getVenues(): Promise<VenueRow[]> {
    return unwrap(await supabase.from("venues").select("*").order("sort_order"));
  },
  async getVenue(id: string): Promise<VenueRow | null> {
    const { data, error } = await supabase.from("venues").select("*").eq("id", id).maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  },
  /** Every dish of every venue (a few hundred rows), in menu order. */
  async getAllMenuItems(): Promise<MenuItemRow[]> {
    return unwrap(
      await supabase
        .from("menu_items")
        .select("*")
        .order("venue_id")
        .order("sort_order")
        .limit(1000),
    );
  },
  async getMenuItems(venueId: string): Promise<MenuItemRow[]> {
    return unwrap(
      await supabase.from("menu_items").select("*").eq("venue_id", venueId).order("sort_order"),
    );
  },
  async getCoupons(): Promise<CouponRow[]> {
    return unwrap(await supabase.from("coupons").select("*").order("sort_order"));
  },
  async getCombos(): Promise<ComboRow[]> {
    return unwrap(await supabase.from("combos").select("*").order("id"));
  },
  async getDineoutVenues(): Promise<DineoutVenueRow[]> {
    return unwrap(await supabase.from("dineout_venues").select("*"));
  },
  async getFeeTiers(): Promise<FeeTierRow[]> {
    return unwrap(await supabase.from("fee_tiers").select("*"));
  },
  async getGates(): Promise<GateRow[]> {
    return unwrap(await supabase.from("gates").select("*").order("sort_order"));
  },
  /** Shop items with the units left on the shelf of one shop. */
  async getShopItems(podId: string = DEFAULT_POD): Promise<ShopItemRow[]> {
    const [skus, stock] = await Promise.all([
      supabase.from("pod_skus").select("*").order("sort_order"),
      supabase.from("pod_stock").select("sku_id, on_hand").eq("pod_id", podId),
    ]);
    const onHand = new Map(unwrap(stock).map((row) => [row.sku_id, row.on_hand]));
    return unwrap(skus).map((sku) => ({
      id: sku.id,
      name: sku.name,
      category: sku.category,
      price: sku.price,
      studentTag: sku.student_tag,
      earnCoins: sku.earn_coins,
      demand: sku.avg_daily_demand,
      onHand: onHand.get(sku.id) ?? 0,
    }));
  },
};

const STALE = 60_000;

export const venuesQueryOptions = () =>
  queryOptions({
    queryKey: ["catalog", "venues"],
    queryFn: catalogRepository.getVenues,
    staleTime: STALE,
  });
export const allMenuItemsQueryOptions = () =>
  queryOptions({
    queryKey: ["catalog", "menu-items"],
    queryFn: catalogRepository.getAllMenuItems,
    staleTime: STALE,
  });
export const couponsQueryOptions = () =>
  queryOptions({
    queryKey: ["catalog", "coupons"],
    queryFn: catalogRepository.getCoupons,
    staleTime: STALE,
  });
export const gatesQueryOptions = () =>
  queryOptions({
    queryKey: ["catalog", "gates"],
    queryFn: catalogRepository.getGates,
    staleTime: STALE,
  });
