import { cn } from "@/lib/utils";

/** Material Symbols (Outlined) glyphs used by the PocketLoop design. */
export type MaterialIconName =
  | "ac_unit"
  | "info"
  | "local_mall"
  | "local_shipping"
  | "currency_rupee_circle"
  | "moped"
  | "package_2"
  | "photo_camera"
  | "qr_code_scanner"
  | "sensors"
  | "shelves"
  | "shopping_bag"
  | "apartment"
  | "arrow_back_ios_new"
  | "badge"
  | "celebration"
  | "domain"
  | "eco"
  | "egg"
  | "emoji_events"
  | "ios_share"
  | "layers"
  | "lightbulb"
  | "mail"
  | "redeem"
  | "restaurant_menu"
  | "spa"
  | "two_wheeler"
  | "verified_user"
  | "visibility"
  | "visibility_off"
  | "account_balance_wallet"
  | "add"
  | "arrow_back"
  | "arrow_forward"
  | "bolt"
  | "calendar_today"
  | "call"
  | "check"
  | "chevron_left"
  | "credit_card"
  | "deck"
  | "directions"
  | "favorite"
  | "hourglass_empty"
  | "menu_book"
  | "music_note"
  | "percent"
  | "receipt"
  | "school"
  | "share"
  | "thumb_up"
  | "wifi"
  | "card_giftcard"
  | "chat_bubble"
  | "check_circle"
  | "chevron_right"
  | "delete"
  | "edit"
  | "edit_square"
  | "featured_seasonal_and_gifts"
  | "groups"
  | "keyboard_arrow_down"
  | "local_fire_department"
  | "location_on"
  | "lock"
  | "logout"
  | "lunch_dining"
  | "menu"
  | "mic"
  | "monetization_on"
  | "person"
  | "ramen_dining"
  | "remove"
  | "restaurant"
  | "rocket_launch"
  | "schedule"
  | "search"
  | "sell"
  | "settings"
  | "shopping_basket"
  | "shopping_cart"
  | "smart_toy"
  | "star"
  | "stars"
  | "storefront"
  | "timer"
  | "verified"
  | "workspace_premium";

interface MaterialIconProps {
  name: MaterialIconName;
  filled?: boolean;
  className?: string;
}

export function MaterialIcon({ name, filled = false, className }: MaterialIconProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("material-icon", className)}
      style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
    >
      {name}
    </span>
  );
}
