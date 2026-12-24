"use client";
import Link from "next/link";
import { Gift } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Empty } from "@/components/ui/bits";
import { inr } from "@/lib/format";
import { useShop } from "./shop-provider";
import { CartRow } from "./parts";

export function CartDrawer() {
  const { cart, drawer, setDrawer } = useShop();
  const close = () => setDrawer(false);
  return (
    <Dialog open={drawer} onClose={close} title="Your cart" kind="drawer">
      {cart.items.length === 0 ? (
        <div className="px-6"><Empty title="Nothing in here yet" text="Pick a flavour and it will wait for you here."><Link href="/shop" onClick={close} className="btn btn-pink">Browse ice creams</Link></Empty></div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">{cart.items.map((i) => <CartRow key={i.variantId} item={i} compact />)}</ul>
          <div className="bg-white px-6 pb-6 pt-4">
            {(cart.hint || cart.discount > 0) && <p className="mb-3 flex items-center gap-2 rounded-field bg-blush px-4 py-2.5 text-sm font-semibold text-pink-ink"><Gift size={18} aria-hidden className="flex-none" />{cart.hint ?? `${cart.coupon?.title}: you save ${inr(cart.discount)}`}</p>}
            <p className="flex items-baseline justify-between font-display text-2xl font-extrabold"><span>Total</span><span className="tabular-nums">{inr(cart.total)}</span></p>
            <p className="text-sm text-soft">Delivery is added at checkout.</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link href="/cart" onClick={close} className="btn btn-line text-grape">View cart</Link>
              <Link href="/checkout" onClick={close} className="btn btn-mango">Checkout</Link>
            </div>
          </div>
        </>
      )}
    </Dialog>
  );
}
