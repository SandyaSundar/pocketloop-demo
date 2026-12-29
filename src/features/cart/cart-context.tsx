import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

export interface CartItem {
  id: string;
  name: string;
  restaurantName: string;
  price: number;
  quantity: number;
  /** Food from a restaurant, or essentials from the campus shop. */
  kind: "food" | "essentials";
  /** The restaurant a food item comes from. */
  venueId?: string;
}

export type CartItemInput = Omit<CartItem, "quantity" | "kind"> & { kind?: CartItem["kind"] };

interface CartContextValue {
  items: CartItem[];
  count: number;
  total: number;
  add: (item: CartItemInput) => void;
  decrement: (id: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

/**
 * The cart lives in the browser while the app is open; checkout sends it to
 * the backend as one order.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  const add = useCallback((item: CartItemInput) => {
    setItems((prev) =>
      prev.some((existing) => existing.id === item.id)
        ? prev.map((existing) =>
            existing.id === item.id ? { ...existing, quantity: existing.quantity + 1 } : existing,
          )
        : [...prev, { ...item, kind: item.kind ?? "food", quantity: 1 }],
    );
  }, []);

  const decrement = useCallback((id: string) => {
    setItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      total: items.reduce((sum, item) => sum + item.quantity * item.price, 0),
      add,
      decrement,
      clear,
    }),
    [items, add, decrement, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside <CartProvider>");
  return value;
}
