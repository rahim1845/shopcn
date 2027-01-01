"use client";

/**
 * Demo storefront state — one client context shared across every page so the
 * cart, drawer, promo, and checkout details survive navigation. This is the
 * "platform adapter" seam: in a real store this would wrap a commerce SDK;
 * here it's in-memory so the demo is deterministic.
 */

import * as React from "react";
import type { Address, Cart, LineItem, Money, Order, Variant } from "@shopcn/types";
import type { CartToastItem } from "@/registry/cart-toast/cart-toast";
import { lineFromVariant, promoByCode, readSavedCart, readSavedOrder, undoLine, usd, withQuantity } from "./cart";
import type { AppliedPromo } from "./cart";
import type { DemoProduct } from "./catalog";
import { FREE_SHIPPING_THRESHOLD } from "./checkout";

export interface CheckoutDetails {
  email: string;
  address: Address | null;
  shippingMethodId: string | null;
  paymentMethodId: string | null;
}

interface StoreState {
  lines: LineItem[];
  cartOpen: boolean;
  promo: AppliedPromo | null;
  updatingLineIds: string[];
  savedIds: string[];
  checkout: CheckoutDetails;
  lastOrder: Order | null;
  lastOrderEmail: string | null;
}

interface StoreContextValue extends StoreState {
  cart: Cart;
  freeShippingThreshold: Money;
  /** False until the saved cart is read back, so pages don't flash "empty". */
  ready: boolean;
  /** `confirm` says how the shopper hears about it: the cart drawer, a small toast, or nothing. */
  addVariant: (
    product: DemoProduct,
    variant: Variant,
    quantity?: number,
    confirm?: "drawer" | "toast" | "none"
  ) => void;
  toast: CartToastItem | null;
  dismissToast: () => void;
  undoAdd: () => void;
  setQuantity: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
  setCartOpen: (open: boolean) => void;
  applyPromo: (code: string) => Promise<void>;
  removePromo: () => void;
  toggleSaved: (productId: string) => void;
  setCheckout: (patch: Partial<CheckoutDetails>) => void;
  completeOrder: (order: Order, email: string) => void;
  reset: () => void;
}

const StoreContext = React.createContext<StoreContextValue | null>(null);

const STORAGE_KEY = "fieldsupply-cart";
/** Kept per tab: an order holds a name and address. */
const ORDER_KEY = "fieldsupply-order";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = React.useState<LineItem[]>([]);
  const [cartOpen, setCartOpen] = React.useState(false);
  const [promo, setPromo] = React.useState<AppliedPromo | null>(null);
  const [savedIds, setSavedIds] = React.useState<string[]>([]);
  const [lastOrder, setLastOrder] = React.useState<Order | null>(null);
  const [lastOrderEmail, setLastOrderEmail] = React.useState<string | null>(null);
  const [ready, setReady] = React.useState(false);
  const [toast, setToast] = React.useState<CartToastItem | null>(null);
  /** What the last toast's Undo puts back: that one line as it was before. */
  const beforeAdd = React.useRef<{ variantId: string; line: LineItem | undefined } | null>(null);
  const latestLines = React.useRef(lines);
  React.useEffect(() => {
    latestLines.current = lines;
  }, [lines]);

  // Persist cart + wishlist so they survive reloads, like a real store.
  // Hydrate once on mount (empty initial state matches the server render).
  React.useEffect(() => {
    try {
      const saved = readSavedCart(window.localStorage.getItem(STORAGE_KEY));
      // One-time hydration from localStorage (an external store), not a render loop.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLines(saved.lines);
      setPromo(saved.promo);
      setSavedIds(saved.savedIds);
      const lastPlaced = readSavedOrder(window.sessionStorage.getItem(ORDER_KEY));
      if (lastPlaced) {
        setLastOrder(lastPlaced.order);
        setLastOrderEmail(lastPlaced.email);
      }
    } catch {
      /* storage can be blocked altogether */
    }
    setReady(true);
  }, []);
  React.useEffect(() => {
    // `ready` arrives together with the restored lines, so the empty start is never saved over them.
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines, promo, savedIds }));
    } catch {
      /* ignore quota errors */
    }
  }, [ready, lines, promo, savedIds]);
  const [updatingLineIds, setUpdating] = React.useState<string[]>([]);
  const [checkout, setCheckoutState] = React.useState<CheckoutDetails>({
    email: "",
    address: null,
    shippingMethodId: null,
    paymentMethodId: null,
  });

  const addVariant: StoreContextValue["addVariant"] = (product, variant, quantity = 1, confirm = "drawer") => {
    setLines((prev) =>
      prev.some((l) => l.variantId === variant.id)
        ? prev.map((l) => (l.variantId === variant.id ? withQuantity(l, l.quantity + quantity) : l))
        : [...prev, lineFromVariant(product, variant, quantity)]
    );
    if (confirm === "drawer") setCartOpen(true);
    if (confirm === "toast") {
      beforeAdd.current = {
        variantId: variant.id,
        line: latestLines.current.find((l) => l.variantId === variant.id),
      };
      setToast({
        id: `${variant.id}-${Date.now()}`,
        title: product.title,
        detail: product.options.length > 0 ? variant.title : undefined,
        image: variant.image,
        price: variant.price.current,
      });
    }
  };
  const dismissToast = React.useCallback(() => setToast(null), []);
  const undoAdd = React.useCallback(() => {
    const added = beforeAdd.current;
    if (added) setLines((prev) => undoLine(prev, added.variantId, added.line));
  }, []);

  const setQuantity = React.useCallback((lineId: string, quantity: number) => {
    setLines((prev) =>
      prev.map((l) => (l.id === lineId ? withQuantity(l, quantity) : l))
    );
  }, []);

  const removeLine = React.useCallback((lineId: string) => {
    setLines((prev) => prev.filter((l) => l.id !== lineId));
  }, []);

  const applyPromo = React.useCallback(async (code: string) => {
    await new Promise((r) => setTimeout(r, 500));
    const found = promoByCode(code);
    if (!found) throw new Error(`"${code}" isn't a valid code. Try SUMMER10.`);
    setPromo(found);
  }, []);

  const removePromo = React.useCallback(() => setPromo(null), []);

  const toggleSaved = React.useCallback((productId: string) => {
    setSavedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const setCheckout = React.useCallback((patch: Partial<CheckoutDetails>) => {
    setCheckoutState((prev) => ({ ...prev, ...patch }));
  }, []);

  const reset = React.useCallback(() => {
    setLines([]);
    setPromo(null);
    setCheckoutState({ email: "", address: null, shippingMethodId: null, paymentMethodId: null });
  }, []);

  const completeOrder = React.useCallback((order: Order, email: string) => {
    setLastOrder(order);
    setLastOrderEmail(email);
    try {
      window.sessionStorage.setItem(ORDER_KEY, JSON.stringify({ order, email }));
    } catch {
      /* ignore quota errors */
    }
    reset();
  }, [reset]);

  const cart: Cart = React.useMemo(() => {
    const subtotalAmount = lines.reduce((sum, l) => sum + l.unitPrice.amount * l.quantity, 0);
    const discountAmount = promo ? Math.round(subtotalAmount * promo.rate) : 0;
    const totalAmount = subtotalAmount - discountAmount;
    return {
      id: "demo-cart",
      lines,
      totalQuantity: lines.reduce((sum, l) => sum + l.quantity, 0),
      cost: {
        subtotal: usd(subtotalAmount),
        discounts: promo ? [{ code: promo.code, label: promo.label, amount: usd(discountAmount) }] : undefined,
        total: usd(totalAmount),
      },
    };
  }, [lines, promo]);

  const value: StoreContextValue = {
    lines,
    cartOpen,
    promo,
    updatingLineIds,
    savedIds,
    checkout,
    lastOrder,
    lastOrderEmail,
    ready,
    toast,
    dismissToast,
    undoAdd,
    cart,
    freeShippingThreshold: usd(FREE_SHIPPING_THRESHOLD),
    addVariant,
    setQuantity,
    removeLine,
    setCartOpen,
    applyPromo,
    removePromo,
    toggleSaved,
    setCheckout,
    completeOrder,
    reset,
  };
  // updatingLineIds is reserved for async cart mutations; kept stable for now.
  void setUpdating;

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = React.useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
