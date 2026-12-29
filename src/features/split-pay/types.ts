export interface CrewMember {
  id: string;
  name: string;
  avatarUrl: string;
  /** Coins this person has chosen to put towards their share. */
  coins: number;
  paid: boolean;
  isHost?: boolean;
  isYou?: boolean;
}

export interface SplitBill {
  restaurantId: string;
  restaurantName: string;
  squadName: string;
  passCode: string;
  /** Booking time and place, e.g. "Sat, Dec 26 • 7:30 PM". */
  when: string;
  areaLabel: string;
  total: number;
  coinLimit: number;
  members: CrewMember[];
}
