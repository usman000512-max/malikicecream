"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bike, Gift, LoaderCircle, Store } from "lucide-react";
import { inr } from "@/lib/format";
import { checkoutSchema, type CheckoutData, type CheckoutInput } from "@/lib/validation";
import type { SlotOption } from "@/services/orders";
import type { Address } from "@/app/(storefront)/checkout/page";
import { post, useShop } from "@/components/cart/shop-provider";
import { CouponForm, Totals } from "@/components/cart/parts";
import { pay, type PaymentRequest } from "./pay";

type Props = {
  user: { name: string; email: string; phone: string } | null; addresses: Address[]; slots: SlotOption[]; stores: { id: string; name: string; address: string }[];
  options: { delivery: boolean; pickup: boolean; cod: boolean; online: boolean; onlineOffReason: boolean; tax: { rate_percent: number; label: string } };
};
const card = (on: boolean) => `flex items-center gap-3 rounded-2xl border-2 p-4 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-violet ${on ? "border-grape bg-lilac" : "border-[#9d8fb5] bg-white hover:border-grape"}`;

export function CheckoutForm({ user, addresses, slots, stores, options }: Props) {
  const router = useRouter();
  const { cart } = useShop();
  const [problem, setProblem] = useState<string | null>(null);
  const [quote, setQuote] = useState<{ fee: number | null; note?: string }>({ fee: null });
  const [leaving, setLeaving] = useState(false);
  const alertRef = useRef<HTMLParagraphElement>(null);
  const first = addresses[0];
  const { register, handleSubmit, watch, setValue, setError, formState: { errors, isSubmitting } } = useForm<CheckoutInput, unknown, CheckoutData>({
    resolver: zodResolver(checkoutSchema), mode: "onTouched",
    defaultValues: {
      name: user?.name ?? "", email: user?.email ?? "", phone: user?.phone ?? "", fulfilment: options.delivery ? "delivery" : "pickup",
      line1: first?.line1 ?? "", line2: first?.line2 ?? "", city: first?.city ?? "", state: first?.state ?? "", pincode: first?.pincode ?? "",
      store_id: stores.length === 1 ? stores[0].id : "", slot: "", payment_method: options.online ? "razorpay" : options.cod ? "cod" : undefined, notes: "", save_address: Boolean(user) && !first,
    },
  });
  const v = watch();
  const pickup = v.fulfilment === "pickup";
  const pin = v.pincode ?? "";

  useEffect(() => {
    if (pickup) { setQuote({ fee: 0 }); return; }
    if (!/^[1-9]\d{5}$/.test(pin)) { setQuote({ fee: null }); return; }
    const stop = new AbortController();
    fetch(`/api/delivery-quote?pincode=${pin}`, { signal: stop.signal }).then(async (r) => { const d = await r.json(); setQuote(r.ok ? { fee: d.fee } : { fee: null, note: d.message }); }).catch(() => {});
    return () => stop.abort();
  }, [pin, pickup, cart.total]);
  useEffect(() => { if (problem) alertRef.current?.focus(); }, [problem]);

  const submit = handleSubmit(async (data) => {
    setProblem(null);
    const r = await post<{ next: string; payment?: PaymentRequest; errors?: Record<string, string>; field?: string }>("/api/checkout", data);
    if (!r.ok) {
      for (const [k, m] of Object.entries(r.data.errors ?? {})) setError(k as FieldPath<CheckoutInput>, { message: m });
      if (r.data.field) setError(r.data.field as FieldPath<CheckoutInput>, { message: r.data.message });
      setProblem(r.data.message ?? "Your order was not placed. Try again.");
      return;
    }
    setLeaving(true);
    const outcome = r.data.payment ? await pay(r.data.payment) : null;
    router.push(r.data.next + (outcome && outcome !== "paid" ? `&result=${outcome}` : ""));
    router.refresh();
  });
  const field = (name: FieldPath<CheckoutInput>, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> & { className?: string; optional?: boolean } = {}) => {
    const { className, optional, ...rest } = extra; const e = errors[name]?.message as string | undefined;
    return <div className={className}><label className="label" htmlFor={`c-${name}`}>{label}{optional && <span className="font-normal text-soft"> (optional)</span>}</label><input id={`c-${name}`} className="input" aria-invalid={e ? true : undefined} aria-describedby={e ? `c-${name}-e` : undefined} {...rest} {...register(name)} />{e && <p id={`c-${name}-e`} className="mt-1.5 text-sm font-semibold text-bad">{e}</p>}</div>;
  };
  const error = (name: FieldPath<CheckoutInput>) => errors[name] && <p role="alert" className="mt-2 font-semibold text-bad">{errors[name]?.message as string}</p>;
  const busy = isSubmitting || leaving;
  const days = [...new Set(slots.map((s) => s.date))];

  return (
    <form onSubmit={submit} noValidate className="mt-9 grid [&>*]:min-w-0 items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
      <div className="grid gap-6">
        <section className="sheet p-6 sm:p-9"><h2 className="h-md mb-5">Your details</h2><div className="grid gap-5 sm:grid-cols-2">{field("name", "Name", { autoComplete: "name" })}{field("phone", "Mobile number", { type: "tel", autoComplete: "tel", inputMode: "tel" })}{field("email", "Email", { type: "email", autoComplete: "email", className: "sm:col-span-2" })}</div></section>

        <section className="sheet p-6 sm:p-9">
          <fieldset><legend className="h-md mb-5 font-display font-extrabold">Delivery or pickup</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {options.delivery && <label className={card(!pickup)}><input type="radio" value="delivery" className="sr-only" {...register("fulfilment")} /><Bike aria-hidden className="text-grape" /><span className="font-semibold">Deliver to me</span></label>}
              {options.pickup && <label className={card(pickup)}><input type="radio" value="pickup" className="sr-only" {...register("fulfilment")} /><Store aria-hidden className="text-grape" /><span className="font-semibold">I will pick it up</span></label>}
            </div>{error("fulfilment")}{!options.delivery && !options.pickup && <p className="font-semibold text-bad">We are not taking orders right now.</p>}
          </fieldset>
          {!pickup ? (
            <div className="mt-7 grid gap-5 sm:grid-cols-6">
              {addresses.length > 0 && <fieldset className="sm:col-span-6"><legend className="label">Saved addresses</legend><div className="flex flex-wrap gap-2">{addresses.map((a) => { const on = v.line1 === a.line1 && v.pincode === a.pincode; return <button key={a.id} type="button" aria-pressed={on} className={`rounded-full px-4 py-2.5 font-semibold ${on ? "bg-grape text-white" : "bg-lilac text-grape"}`} onClick={() => (["line1", "line2", "city", "state", "pincode"] as const).forEach((k) => setValue(k, a[k], { shouldValidate: true }))}>{a.label}: {a.line1}</button>; })}</div></fieldset>}
              {field("line1", "House number and street", { autoComplete: "address-line1", className: "sm:col-span-6" })}{field("line2", "Area or landmark", { autoComplete: "address-line2", className: "sm:col-span-6", optional: true })}
              {field("pincode", "PIN code", { inputMode: "numeric", maxLength: 6, autoComplete: "postal-code", className: "sm:col-span-2" })}{field("city", "City", { autoComplete: "address-level2", className: "sm:col-span-2" })}{field("state", "State", { autoComplete: "address-level1", className: "sm:col-span-2" })}
              {quote.note && !errors.pincode && <p role="status" className="font-semibold text-bad sm:col-span-6">{quote.note}</p>}
              {user && <label className="flex min-h-11 items-center gap-3 font-semibold sm:col-span-6"><input type="checkbox" className="check" {...register("save_address")} />Save this address to my account</label>}
            </div>
          ) : (
            <fieldset className="mt-7"><legend className="label">Store</legend><div className="grid gap-3">{stores.map((s) => <label key={s.id} className={card(v.store_id === s.id)}><input type="radio" value={s.id} className="check" {...register("store_id")} /><span><span className="block font-semibold">{s.name}</span><span className="text-sm text-soft">{s.address || "Address to be added"}</span></span></label>)}</div>{error("store_id")}</fieldset>
          )}
          {days.length > 0 && <fieldset className="mt-7"><legend className="label">{pickup ? "When will you come?" : "When should we arrive?"}</legend><div className="grid gap-4">{days.map((d) => <div key={d} className="grid gap-2 sm:grid-cols-[7rem_1fr] sm:items-center"><span className="font-semibold">{slots.find((s) => s.date === d)!.day}</span><div className="flex flex-wrap gap-2">{slots.filter((s) => s.date === d).map((s) => <label key={s.value} className={`inline-flex min-h-11 items-center rounded-full border-2 px-4 font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-violet ${v.slot === s.value ? "border-grape bg-grape text-white" : "border-[#9d8fb5] hover:border-grape"}`}><input type="radio" value={s.value} className="sr-only" {...register("slot")} />{s.label}</label>)}</div></div>)}</div>{error("slot")}</fieldset>}
          <div className="mt-7"><label className="label" htmlFor="c-notes">Note for us <span className="font-normal text-soft">(optional)</span></label><textarea id="c-notes" className="input !min-h-20" maxLength={300} {...register("notes")} /></div>
        </section>

        <section className="sheet p-6 sm:p-9"><fieldset><legend className="h-md mb-5 font-display font-extrabold">Payment</legend>
          <div className="grid gap-3">
            {options.online && <label className={card(v.payment_method === "razorpay")}><input type="radio" value="razorpay" className="check" {...register("payment_method")} /><span><span className="block font-semibold">Pay online</span><span className="text-sm text-soft">UPI, cards, netbanking and wallets through Razorpay</span></span></label>}
            {options.cod && <label className={card(v.payment_method === "cod")}><input type="radio" value="cod" className="check" {...register("payment_method")} /><span><span className="block font-semibold">{pickup ? "Pay at the store" : "Cash on delivery"}</span><span className="text-sm text-soft">{pickup ? "Pay when you collect" : "Pay when it arrives"}</span></span></label>}
            {options.onlineOffReason && <p className="text-soft">Online payment is not switched on yet.</p>}
            {!options.online && !options.cod && <p className="font-semibold text-bad">No payment method is available right now. Please contact us to order.</p>}
          </div>{error("payment_method")}</fieldset></section>
      </div>

      <aside aria-label="Order summary" className="sheet grid gap-5 p-6 sm:p-8 lg:sticky lg:top-32">
        <h2 className="h-md">Your order</h2>
        <ul className="grid gap-2">{cart.items.map((i) => <li key={i.variantId} className="flex justify-between gap-4"><span>{i.quantity} × {i.name} <span className="text-sm text-soft">{i.variantName}</span></span><span className="tabular-nums">{inr(i.unitPrice * i.quantity)}</span></li>)}</ul>
        {cart.hint && <p className="flex items-center gap-2 rounded-field bg-blush px-4 py-3 text-sm font-semibold text-pink-ink"><Gift size={18} aria-hidden className="flex-none" />{cart.hint}</p>}
        <CouponForm />
        <Totals fee={quote.fee} feeNote={pickup ? "Free" : undefined} />
        {options.tax.rate_percent > 0 && <p className="-mt-3 text-sm text-soft">Prices include {options.tax.rate_percent}% {options.tax.label}.</p>}
        {problem && <p ref={alertRef} tabIndex={-1} role="alert" className="rounded-field bg-[#ffe1e1] px-4 py-3 font-semibold text-bad">{problem}</p>}
        <button type="submit" className="btn btn-mango w-full" disabled={busy || cart.blocked || !cart.items.length}>{busy && <LoaderCircle size={19} className="animate-spin" aria-hidden />}{busy ? "Placing your order" : v.payment_method === "razorpay" ? "Continue to payment" : "Place order"}</button>
      </aside>
    </form>
  );
}
