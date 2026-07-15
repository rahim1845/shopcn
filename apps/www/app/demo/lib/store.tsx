"use client";

/**
 * Demo storefront state — one client context shared across every page so the
 * cart, drawer, promo, and checkout details survive navigation. This is the
 * "platform adapter" seam: in a real store this would wrap a commerce SDK;
 * here it's in-memory so the demo is deterministic.
 */

import * as React from "react";
import type { Address, Cart, LineItem, Money, Order, Variant } from "@shopcn/types";
import type { DemoProduct } from "./catalog";

const CURRENCY = "USD";
const FREE_SHIPPING_THRESHOLD = 7500; // $75
const usd = (amount: number): Money => ({ amount, currencyCode: CURRENCY });

interface AppliedPromo {
  code: string;
  label: string;
  /** fraction, e.g. 0.1 for 10% off subtotal */
  rate: number;
}

const PROMOS: Record<string, AppliedPromo> = {
  SUMMER10: { code: "SUMMER10", label: "Summer sale", rate: 0.1 },
  FIELD15: { code: "FIELD15", label: "Welcome offer", rate: 0.15 },
};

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
  addVariant: (product: DemoProduct, variant: Variant, quantity?: number) => void;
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

function lineFromVariant(product: DemoProduct, variant: Variant, quantity: number): LineItem {
  return {
    id: `line_${variant.id}`,
    productId: product.id,
    variantId: variant.id,
    title: product.title,
    variantTitle: variant.selectedOptions.length > 0 ? variant.title : undefined,
    selectedOptions: variant.selectedOptions,
    image: variant.image ?? product.featuredImage ?? product.images[0],
    quantity,
    unitPrice: variant.price.current,
    compareAtUnitPrice: variant.price.compareAt,
    lineTotal: usd(variant.price.current.amount * quantity),
  };
}

const STORAGE_KEY = "fieldsupply-cart";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = React.useState<LineItem[]>([]);
  const [cartOpen, setCartOpen] = React.useState(false);
  const [promo, setPromo] = React.useState<AppliedPromo | null>(null);
  const [savedIds, setSavedIds] = React.useState<string[]>([]);

  // Persist cart + wishlist so they survive reloads, like a real store.
  // Hydrate once on mount (empty initial state matches the server render).
  const hydrated = React.useRef(false);
  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as {
          lines?: LineItem[];
          promo?: AppliedPromo | null;
          savedIds?: string[];
        };
        // One-time hydration from localStorage (an external store), not a render loop.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (saved.lines?.length) setLines(saved.lines);
        if (saved.promo) setPromo(saved.promo);
        if (saved.savedIds?.length) setSavedIds(saved.savedIds);
      }
    } catch {
      /* ignore corrupt storage */
    }
    hydrated.current = true;
  }, []);
  React.useEffect(() => {
    if (!hydrated.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines, promo, savedIds }));
    } catch {
      /* ignore quota errors */
    }
  }, [lines, promo, savedIds]);
  const [updatingLineIds, setUpdating] = React.useState<string[]>([]);
  const [checkout, setCheckoutState] = React.useState<CheckoutDetails>({
    email: "",
    address: null,
    shippingMethodId: null,
    paymentMethodId: null,
  });
  const [lastOrder, setLastOrder] = React.useState<Order | null>(null);
  const [lastOrderEmail, setLastOrderEmail] = React.useState<string | null>(null);

  const addVariant = React.useCallback((product: DemoProduct, variant: Variant, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.variantId === variant.id);
      if (existing) {
        return prev.map((l) =>
          l.variantId === variant.id
            ? { ...l, quantity: l.quantity + quantity, lineTotal: usd(l.unitPrice.amount * (l.quantity + quantity)) }
            : l
        );
      }
      return [...prev, lineFromVariant(product, variant, quantity)];
    });
    setCartOpen(true);
  }, []);

  const setQuantity = React.useCallback((lineId: string, quantity: number) => {
    setLines((prev) =>
      prev.map((l) => (l.id === lineId ? { ...l, quantity, lineTotal: usd(l.unitPrice.amount * quantity) } : l))
    );
  }, []);

  const removeLine = React.useCallback((lineId: string) => {
    setLines((prev) => prev.filter((l) => l.id !== lineId));
  }, []);

  const applyPromo = React.useCallback(async (code: string) => {
    await new Promise((r) => setTimeout(r, 500));
    const found = PROMOS[code.trim().toUpperCase()];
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
