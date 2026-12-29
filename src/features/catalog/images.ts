/** Pictures for the places and shop items stored in the database, keyed by their id. */
import a0 from "@/assets/catalog/sku_biscuits.webp.asset.json";
import a1 from "@/assets/catalog/sku_chikki.webp.asset.json";
import a2 from "@/assets/catalog/sku_chips.webp.asset.json";
import a3 from "@/assets/catalog/sku_cold_coffee.webp.asset.json";
import a4 from "@/assets/catalog/sku_cup_noodles.webp.asset.json";
import a5 from "@/assets/catalog/sku_desk_lamp.webp.asset.json";
import a6 from "@/assets/catalog/sku_energy_drink.webp.asset.json";
import a7 from "@/assets/catalog/sku_gel_pens.webp.asset.json";
import a8 from "@/assets/catalog/sku_highlighters.webp.asset.json";
import a9 from "@/assets/catalog/sku_noodles_4pk.webp.asset.json";
import a10 from "@/assets/catalog/sku_notebook.webp.asset.json";
import a11 from "@/assets/catalog/sku_poha_cup.webp.asset.json";
import a12 from "@/assets/catalog/sku_shampoo.webp.asset.json";
import a13 from "@/assets/catalog/sku_toothpaste.webp.asset.json";
import a14 from "@/assets/catalog/sku_water_1l.webp.asset.json";
import a15 from "@/assets/catalog/venue-cf_cakes_and_pies.webp.asset.json";
import a16 from "@/assets/catalog/venue-cf_dessert_bee.webp.asset.json";
import a17 from "@/assets/catalog/venue-cf_london_cakes.webp.asset.json";
import a18 from "@/assets/catalog/venue-cf_muscat_bakery.webp.asset.json";
import a19 from "@/assets/catalog/venue-cf_robins_pastry.webp.asset.json";
import a20 from "@/assets/catalog/venue-cf_ze_flavors.webp.asset.json";
import a21 from "@/assets/catalog/venue-fc_ganesh_food_court.webp.asset.json";
import a22 from "@/assets/catalog/venue-fc_geant_cafe.webp.asset.json";
import a23 from "@/assets/catalog/venue-fc_tummy_temptation.webp.asset.json";
import a24 from "@/assets/catalog/venue-res_lemon_tree_kitchen.webp.asset.json";
import a25 from "@/assets/catalog/venue-res_marakkesh_mandi.webp.asset.json";
import a26 from "@/assets/catalog/venue-res_nellai_nalabagam.webp.asset.json";
import a27 from "@/assets/catalog/venue-res_nellai_raja_tiffin.webp.asset.json";
import a28 from "@/assets/catalog/venue-res_nivis_kitchen.webp.asset.json";
import a29 from "@/assets/catalog/venue-res_raza_kitchen.webp.asset.json";
import a30 from "@/assets/catalog/venue-res_sangeetha_veg.webp.asset.json";
import a31 from "@/assets/catalog/venue-res_skj_multi_cuisine.webp.asset.json";
import a32 from "@/assets/catalog/venue-res_sri_motel_highway.webp.asset.json";
import a33 from "@/assets/catalog/venue-res_ss_bucket_biryani.webp.asset.json";

const IMAGES: Record<string, string> = {
  sku_biscuits: a0.url,
  sku_chikki: a1.url,
  sku_chips: a2.url,
  sku_cold_coffee: a3.url,
  sku_cup_noodles: a4.url,
  sku_desk_lamp: a5.url,
  sku_energy_drink: a6.url,
  sku_gel_pens: a7.url,
  sku_highlighters: a8.url,
  sku_noodles_4pk: a9.url,
  sku_notebook: a10.url,
  sku_poha_cup: a11.url,
  sku_shampoo: a12.url,
  sku_toothpaste: a13.url,
  sku_water_1l: a14.url,
  cf_cakes_and_pies: a15.url,
  cf_dessert_bee: a16.url,
  cf_london_cakes: a17.url,
  cf_muscat_bakery: a18.url,
  cf_robins_pastry: a19.url,
  cf_ze_flavors: a20.url,
  fc_ganesh_food_court: a21.url,
  fc_geant_cafe: a22.url,
  fc_tummy_temptation: a23.url,
  res_lemon_tree_kitchen: a24.url,
  res_marakkesh_mandi: a25.url,
  res_nellai_nalabagam: a26.url,
  res_nellai_raja_tiffin: a27.url,
  res_nivis_kitchen: a28.url,
  res_raza_kitchen: a29.url,
  res_sangeetha_veg: a30.url,
  res_skj_multi_cuisine: a31.url,
  res_sri_motel_highway: a32.url,
  res_ss_bucket_biryani: a33.url,
};

const FALLBACK = a0.url;

/** Picture for a venue or shop item id; a generic food picture when none exists. */
export function catalogImage(id: string): string {
  return IMAGES[id] ?? FALLBACK;
}
