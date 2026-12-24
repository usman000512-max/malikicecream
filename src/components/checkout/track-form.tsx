"use client";
import { useActionState } from "react";
import { trackAction, type TrackState } from "@/app/actions";
import { Field, Notice, Submit } from "@/components/forms/form";
import { day, paymentLabel, statusLabel } from "@/lib/format";
import { Timeline } from "./order-parts";

export function TrackForm({ number }: { number: string }) {
  const [state, run, pending] = useActionState<TrackState, FormData>(trackAction, {});
  const o = state.order;
  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <form action={run} noValidate className="sheet grid gap-5 p-7 md:p-10">
        <Field name="number" label="Order number" state={state} required defaultValue={number} hint="It looks like MIC-7KQ2XHPA" autoComplete="off" autoCapitalize="characters" />
        <Field name="contact" label="Phone or email on the order" state={state} required />
        {!state.ok && <Notice state={state} />}<div><Submit pending={pending}>Track order</Submit></div>
      </form>
      <div aria-live="polite">{o && <section aria-label={`Order ${o.number}`} className="sheet p-7 md:p-10">
        <h2 className="h-md">{statusLabel(o.status, o.fulfilment)}</h2>
        <p className="mb-6 mt-1 text-soft">{o.number}, {paymentLabel(o.payment_status, o.fulfilment).toLowerCase()}{o.slot_date && <>. {o.fulfilment === "pickup" ? "Pickup" : "Arriving"} {day(o.slot_date)}, {o.slot_label}</>}</p>
        {o.status === "pending_payment" ? <p>We are waiting for the payment to be confirmed. Your order starts as soon as it is.</p> : <Timeline order={o} />}
        <ul className="mt-6 border-t-2 border-dashed border-line pt-4">{o.items.map((i, n) => <li key={n}>{i.quantity} × {i.name}, {i.variant_name}</li>)}</ul>
      </section>}</div>
    </div>
  );
}
