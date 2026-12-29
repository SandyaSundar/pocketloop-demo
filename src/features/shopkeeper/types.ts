export type RackSize = "small" | "medium" | "large";

export interface ShopApplication {
  shopName: string;
  ownerName: string;
  mobile: string;
  location: string;
  rackSize: RackSize;
  /** File name of the shop-front photo, when one was picked. */
  photoName: string | null;
}

export interface OrderItemThumb {
  name: string;
  imageUrl: string;
}

export interface NewShopOrder {
  id: string;
  racks: string;
  source: string;
  /** Seconds left to pack when the page loads. */
  secondsLeft: number;
  items: OrderItemThumb[];
}

export type WaitingOrder = {
  id: string;
  itemCount: number;
  rack: string;
} & (
  | { status: "ready"; riderEta: string; riderImageUrl: string }
  | { status: "picked-up"; earned: number; pickedUpAgo: string }
);

export interface ShopDashboard {
  shopName: string;
  gate: string;
  partnerId: string;
  avgPackMinutes: number;
  onTrack: boolean;
  ordersToday: number;
  storeHealthPercent: number;
  rating: number;
  toPack: number;
  ridersArriving: number;
  shelfFullPercent: number;
  newOrder: NewShopOrder | null;
  waiting: WaitingOrder[];
}

export interface ScanItem {
  id: string;
  quantity: number;
  name: string;
  place: string;
  imageUrl: string;
  /** Already scanned when the page opens. */
  scanned: boolean;
}

export interface ScanOrder {
  /** Backend id of the order. */
  orderId: string;
  /** Short order code shown to the shopkeeper. */
  id: string;
  gate: string;
  partnerId: string;
  secondsLeft: number;
  earnOnCompletion: number;
  cameraImageUrl: string;
  items: ScanItem[];
}

export type StockFilter = "all" | "low" | "restock" | "fast";

export interface ShelfItem {
  id: string;
  name: string;
  place: string;
  imageUrl: string;
  units: number;
  capacity: number;
  restockRequested: boolean;
  fastMoving: boolean;
}

export interface ShelfStock {
  shopName: string;
  racks: string;
  totalSkus: number;
  lowStockCount: number;
  capacityPercent: number;
  items: ShelfItem[];
}

export type EarningsPeriod = "today" | "week" | "month";

export interface EarningsSummary {
  title: string;
  fees: number;
  /** e.g. "+18% vs last week"; null when there is nothing to compare. */
  trend: string | null;
  ordersPacked: number;
  avgPerOrder: number;
  bonus: number;
}

export interface FeeActivity {
  id: string;
  title: string;
  detail: string;
  amount: number;
  kind: "credited" | "bonus";
  today: boolean;
}

export interface ShopEarnings {
  shopLine: string;
  summaries: Record<EarningsPeriod, EarningsSummary>;
  activity: FeeActivity[];
}

export interface Carton {
  id: string;
  name: string;
  place: string;
  imageUrl: string;
  units: number;
  /** Already verified when the page opens. */
  verified: boolean;
}

export interface Shipment {
  id: string;
  shopName: string;
  racks: string;
  cameraImageUrl: string;
  cartons: Carton[];
}
