"use client";
import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Tag, Trash2, X } from "lucide-react";
import { inr } from "@/lib/format";
import type { CartLine } from "@/services/cart";
import { useShop } from "./shop-provider";

export function Quantity({ value, onChange, max = 20, min = 1, label, disabled }: { value: number; onChange: (n: number) => void; max?: number; min?: number; label: string; disabled?: boolean }) {
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="inline-flex items-center rounded-full bg-lilac text-grape">
      <button type="button" className="icon-btn" disabled={disabled || value <= min} onClick={() => onChange(value - 1)} aria-label="One less"><Minus size={18} aria-hidden /></button>
      <span className="min-w-7 text-center font-bold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" className="icon-btn" disabled={disabled || value >= max} onClick={() => onChange(value + 1)} aria-label="One more"><Plus size={18} aria-hidden /></button>
    </div>
  );
}
export function CartRow({ item, compact }: { item: CartLine; compact?: boolean }) {
  const { setQuantity, busy } = useShop();
  const short = item.quantity > item.stock;
  return (
    <li className="flex gap-4 py-4">
      <Link href={`/product/${item.slug}`} tabIndex={-1} aria-hidden className={`relative grid flex-none place-items-center overflow-hidden rounded-[20px] ${compact ? "h-20 w-20" : "h-24 w-24 sm:h-32 sm:w-32"}`} style={{ background: item.colour }}>
        {item.image && <Image src={item.image} alt="" width={128} height={128} className="h-[88%] w-[88%] object-contain" />}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div><Link href={`/product/${item.slug}`} className="font-display text-lg font-bold leading-tight hover:underline">{item.name}</Link>
            <p className="text-sm text-soft">{item.variantName}, {inr(item.unitPrice)} each</p></div>
          <span className="font-display text-lg font-bold tabular-nums">{inr(item.unitPrice * item.quantity)}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <Quantity value={item.quantity} max={Math.max(1, Math.min(20, item.stock))} onChange={(n) => setQuantity(item.variantId, n)} label={item.name} disabled={busy} />
          <button type="button" className="icon-btn text-soft" disabled={busy} onClick={() => setQuantity(item.variantId, 0)} aria-label={`Remove ${item.name}, ${item.variantName}`}><Trash2 size={18} aria-hidden /></button>
        </div>
        {short && <p className="mt-1 text-sm font-semibold text-bad">{item.stock ? `Only ${item.stock} left. Lower the quantity to check out.` : "Sold out. Remove it to check out."}</p>}
      </div>
    </li>
  );
}
export function CouponForm() {
  const { cart, applyCoupon, busy } = useShop();
  const [code, setCode] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const id = useId();
  const apply = async () => { if (!code.trim()) return setNote("Type a coupon code first."); const n = await applyCoupon(code); setNote(n); if (!n) setCode(""); };
  // Not a <form>: this also sits inside the checkout form, and forms cannot be nested.
  return (
    <div>
      {cart.enteredCode ? (
        <p className="flex items-center justify-between gap-2 rounded-field bg-lilac px-4 py-1.5 font-semibold text-grape">
          <span className="flex items-center gap-2"><Tag size={16} aria-hidden />{cart.enteredCode}</span>
          <button type="button" className="icon-btn" disabled={busy} onClick={() => { setNote(null); applyCoupon(null); }} aria-label={`Remove code ${cart.enteredCode}`}><X size={18} aria-hidden /></button>
        </p>
      ) : (
        <div role="group" aria-label="Coupon">
          <label htmlFor={id} className="label">Coupon code</label>
          <div className="flex gap-2">
            <input id={id} className="input uppercase" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } }} autoComplete="off" aria-describedby={`${id}-n`} />
            <button type="button" className="btn btn-sm btn-grape" disabled={busy} onClick={apply}>Apply</button>
          </div>
        </div>
      )}
      <p id={`${id}-n`} role="status" className="mt-1.5 text-sm font-medium text-pink-ink empty:hidden">{note ?? cart.couponNote}</p>
    </div>
  );
}
export function Totals({ fee, feeNote }: { fee?: number | null; feeNote?: string }) {
  const { cart } = useShop();
  return (
    <dl className="grid gap-2 tabular-nums">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(cart.subtotal)}</dd></div>
      {cart.discount > 0 && <div className="flex justify-between gap-4 font-semibold text-good"><dt>{cart.coupon?.title}</dt><dd className="whitespace-nowrap">−{inr(cart.discount)}</dd></div>}
      <div className="flex justify-between gap-4"><dt>Delivery</dt><dd className={fee == null ? "text-right text-soft" : ""}>{fee == null ? feeNote ?? "Worked out from your PIN code" : fee === 0 ? "Free" : inr(fee)}</dd></div>
      <div className="mt-2 flex items-baseline justify-between border-t-2 border-dashed border-line pt-3 font-display text-2xl font-extrabold"><dt>Total</dt><dd>{inr(cart.total + (fee ?? 0))}</dd></div>
    </dl>
  );
}
