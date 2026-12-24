"use client";
import Link from "next/link";
import { Gift } from "lucide-react";
import { Empty } from "@/components/ui/bits";
import { useShop } from "./shop-provider";
import { CartRow, CouponForm, Totals } from "./parts";

export function CartPage() {
  const { cart, ready } = useShop();
  if (!ready) return <div role="status" aria-label="Loading your cart" className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr]"><div className="skeleton h-72" /><div className="skeleton h-72" /></div>;
  if (!cart.items.length) return <Empty title="Nothing in here yet" text="Pick a flavour and it will wait for you here."><Link href="/shop" className="btn btn-pink">Browse ice creams</Link></Empty>;
  return (
    <div className="mt-8 grid [&>*]:min-w-0 items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
      <div className="sheet px-5 py-2 sm:px-8"><ul className="divide-y divide-line">{cart.items.map((i) => <CartRow key={i.variantId} item={i} />)}</ul></div>
      <aside aria-label="Order total" className="sheet grid gap-5 p-6 sm:p-8 lg:sticky lg:top-32">
        {cart.hint && <p className="flex items-center gap-2 rounded-field bg-blush px-4 py-3 font-semibold text-pink-ink"><Gift size={20} aria-hidden className="flex-none" />{cart.hint}</p>}
        <CouponForm />
        <Totals />
        {cart.blocked ? <p role="alert" className="font-semibold text-bad">Fix the items marked in red to check out.</p> : <Link href="/checkout" className="btn btn-mango w-full">Go to checkout</Link>}
        <Link href="/shop" className="link justify-self-center">Continue shopping</Link>
      </aside>
    </div>
  );
}
