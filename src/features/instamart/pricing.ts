import type { PackSize, Product } from "./types";

/** Whole-percent markdown from MRP, rounded down: ₹56 on ₹64 is 12%. */
export function discountPercent(price: number, mrp: number | null): number {
  if (mrp === null || mrp <= price) return 0;
  return Math.floor(((mrp - price) / mrp) * 100);
}

/** Price of one unit in a pack, to the nearest rupee. */
export function unitPrice(pack: PackSize): number {
  return Math.round(pack.price / Math.max(1, pack.units));
}

/**
 * What one pack costs in a pooled order. The pool deal is priced for the
 * product's main pack; other packs pool at their normal price.
 */
export function poolPackPrice(product: Product, pack: PackSize): number {
  const isMainPack = pack.price === product.price;
  return isMainPack && product.poolPrice !== null ? product.poolPrice : pack.price;
}

/** Rupees saved per pack by pooling; 0 when there is no pool deal for it. */
export function poolSaving(product: Product, pack: PackSize): number {
  return pack.price - poolPackPrice(product, pack);
}
