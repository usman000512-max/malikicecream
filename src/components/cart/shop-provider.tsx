"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CircleAlert, CircleCheck } from "lucide-react";
import type { CartView } from "@/services/cart";

type Toast = { id: number; text: string; bad?: boolean };
type Person = { signedIn: boolean; isAdmin: boolean };
type Session = { cart: CartView; wishlist: string[]; person: Person };
const EMPTY: CartView = { items: [], count: 0, subtotal: 0, discount: 0, total: 0, coupon: null, enteredCode: null, couponNote: null, hint: null, blocked: false };
/** Pages where the server changes the cart or the account. Leaving one means we ask again. */
const CHANGES = /^\/(login|register|reset-password|account|checkout|order-success|cart)/;

type Shop = {
  person: Person; ready: boolean; cart: CartView; wishlist: string[]; busy: boolean; drawer: boolean; quick: string | null;
  setDrawer: (open: boolean) => void; setQuick: (slug: string | null) => void; toast: (text: string, bad?: boolean) => void;
  add: (variantId: string, quantity: number, name: string, open?: boolean) => Promise<boolean>;
  setQuantity: (variantId: string, quantity: number) => Promise<void>;
  applyCoupon: (code: string | null) => Promise<string | null>;
  toggleWish: (productId: string, name: string) => Promise<void>; refresh: () => Promise<void>;
};
const Context = createContext<Shop | null>(null);
export const useShop = () => { const s = useContext(Context); if (!s) throw new Error("useShop needs ShopProvider"); return s; };

export async function post<T>(url: string, body: unknown): Promise<{ ok: boolean; status: number; data: T & { message?: string } }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { ok: res.ok, status: res.status, data: await res.json() };
  } catch {
    return { ok: false, status: 0, data: { message: "No connection. Check your internet and try again." } as T & { message: string } };
  }
}

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [ready, setReady] = useState(false);
  const [person, setPerson] = useState<Person>({ signedIn: false, isAdmin: false });
  const [cart, setCart] = useState(EMPTY);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [drawer, setDrawer] = useState(false);
  const [quick, setQuick] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const ids = useRef(0);
  // Who is here and what they saved. Kept out of the page itself so every page can be cached.
  const refresh = useCallback(async () => {
    try { const res = await fetch("/api/session", { cache: "no-store" }); if (!res.ok) return; const s: Session = await res.json(); setCart(s.cart); setWishlist(s.wishlist); setPerson(s.person); setReady(true); } catch {}
  }, []);
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (last.current === null || CHANGES.test(last.current) || CHANGES.test(path)) refresh();
    last.current = path;
  }, [path, refresh]);
  useEffect(() => { const back = (e: PageTransitionEvent) => { if (e.persisted) refresh(); }; addEventListener("pageshow", back); return () => removeEventListener("pageshow", back); }, [refresh]);

  // Shown in the top layer, and re-raised each time, so messages sit above open dialogs.
  const tray = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = tray.current; if (!t) return; if (t.matches(":popover-open")) t.hidePopover(); if (toasts.length) t.showPopover(); }, [toasts]);

  const toast = useCallback((text: string, bad?: boolean) => {
    const id = ++ids.current;
    setToasts((t) => [...t.slice(-2), { id, text, bad }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500);
  }, []);
  const change = useCallback(async (body: unknown) => {
    setBusy(true);
    const r = await post<CartView>("/api/cart", body);
    setBusy(false);
    if (r.ok) setCart(r.data);
    return r;
  }, []);

  const value = useMemo<Shop>(() => ({
    person, ready, cart, wishlist, busy, drawer, quick, setDrawer, setQuick, toast,
    add: async (variantId, quantity, name, open = true) => {
      const r = await change({ action: "add", variantId, quantity });
      if (!r.ok) { toast(r.data.message ?? "That could not be added.", true); return false; }
      if (open) { setQuick(null); setDrawer(true); }
      toast(`${name} added to cart`);
      return true;
    },
    setQuantity: async (variantId, quantity) => { const r = await change({ action: "set", variantId, quantity }); if (!r.ok) toast(r.data.message ?? "That could not be changed.", true); },
    applyCoupon: async (code) => { const r = await change({ action: "coupon", code }); return r.ok ? (r.data.message ?? null) : (r.data.message ?? "That code did not work."); },
    toggleWish: async (productId, name) => {
      const r = await post<{ saved: boolean; ids: string[] }>("/api/wishlist", { productId });
      if (!r.ok) return toast(r.data.message ?? "That could not be saved.", true);
      setWishlist(r.data.ids); toast(r.data.saved ? `${name} saved to wishlist` : `${name} removed from wishlist`);
    },
    refresh,
  }), [person, ready, cart, wishlist, busy, drawer, quick, toast, change, refresh]);

  return (
    <Context.Provider value={value}>
      {children}
      <div ref={tray} popover="manual" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 top-auto m-0 w-full justify-items-center gap-2 border-0 bg-transparent px-4 [&:popover-open]:grid">
        {toasts.map((t) => (
          <p key={t.id} className={`flex items-center gap-2 rounded-full px-5 py-3 font-semibold shadow-lift [animation:rise_.3s] ${t.bad ? "bg-bad text-white" : "bg-ink text-white"}`}>
            {t.bad ? <CircleAlert size={18} aria-hidden /> : <CircleCheck size={18} aria-hidden className="text-mango" />}{t.text}
          </p>
        ))}
      </div>
    </Context.Provider>
  );
}
