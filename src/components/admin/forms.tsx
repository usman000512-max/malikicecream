"use client";
import { useActionState } from "react";
import { changeOrder, checkPayment, markRefunded, saveRole, saveSettings, saveStock, saveStoreProducts } from "@/app/admin/actions";
import { ActionForm, Field, Notice, Submit } from "@/components/forms/form";
import { ROLES } from "@/lib/permissions";
import { statusLabel } from "@/lib/format";

export function StockRow({ id, name, quantity, low }: { id: string; name: string; quantity: number; low: number }) {
  const [state, run, pending] = useActionState(saveStock, {});
  return <form action={run} key={`${quantity}-${low}`} className="flex items-center justify-end gap-2"><input type="hidden" name="id" value={id} /><input type="hidden" name="was" value={quantity} />
    {state.message && <span role="status" className={`text-sm font-semibold ${state.ok ? "text-good" : "text-bad"}`}>{state.message}</span>}
    <input name="quantity" className="input !min-h-11 !w-24 text-right" inputMode="numeric" defaultValue={quantity} aria-label={`Stock of ${name}`} /><input name="low" className="input !min-h-11 !w-20 text-right" inputMode="numeric" defaultValue={low} aria-label={`Low stock warning for ${name}`} /><button className="btn btn-sm btn-grape" disabled={pending}>Save</button></form>;
}
export function OrderControls({ id, next, fulfilment, refundDue }: { id: string; next: string[]; fulfilment: string; refundDue: boolean }) {
  const [state, run, pending] = useActionState(changeOrder, {}); const [r, refund, busy] = useActionState(markRefunded, {});
  return <div className="grid gap-4">{next.length > 0 ? <form action={run} className="grid gap-4"><input type="hidden" name="id" value={id} /><label className="field"><span>Note for the record (optional)</span><input name="note" className="input" maxLength={300} /></label><div className="flex flex-wrap gap-2">{next.map((s) => <button key={s} name="to" value={s} disabled={pending} className={`btn btn-sm ${s === "cancelled" ? "btn-line text-bad" : "btn-grape"}`}>{s === "cancelled" ? "Cancel order" : `Mark as ${statusLabel(s, fulfilment).toLowerCase()}`}</button>)}</div></form> : <p className="text-soft">This order is finished.</p>}
    <Notice state={state} />{refundDue && <form action={refund} className="rounded-2xl bg-[#ffe1e1] p-4"><input type="hidden" name="id" value={id} /><p className="mb-3"><strong>Refund due.</strong> Send the money from your Razorpay dashboard first. A full Razorpay refund updates this by itself through the webhook.</p><button className="btn btn-sm bg-bad text-white" disabled={busy}>Mark as refunded</button></form>}<Notice state={r} /></div>;
}
export type SettingField = { name: string; label: string; type?: "text" | "textarea" | "bool" | "file"; value?: string | number | boolean; hint?: string; wide?: boolean; required?: boolean };
export function SettingsForm({ section, fields, hidden = {} }: { section: string; fields: SettingField[]; hidden?: Record<string, string> }) {
  return <ActionForm action={saveSettings} submit="Save" className="grid gap-4 sm:grid-cols-2 [&>:last-child]:sm:col-span-2">{(s) => <><input type="hidden" name="section" value={section} />{Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
    {fields.map((f) => f.type === "bool" ? <label key={f.name} className={`flex min-h-11 items-center gap-3 font-semibold ${f.wide ? "sm:col-span-2" : ""}`}><input type="checkbox" name={f.name} value="1" className="check" defaultChecked={Boolean(f.value)} />{f.label}</label>
      : <Field key={f.name} name={f.name} label={f.label} state={s} hint={f.hint} required={f.required} as={f.type === "textarea" ? "textarea" : "input"} type={f.type === "file" ? "file" : undefined} accept={f.type === "file" ? "image/webp,image/png,image/jpeg" : undefined} defaultValue={f.value as string} className={f.wide ? "sm:col-span-2" : ""} />)}</>}</ActionForm>;
}
export function RoleForm() {
  return <ActionForm action={saveRole} submit="Set role" className="grid gap-4 sm:grid-cols-2 [&>:last-child]:sm:col-span-2">{(s) => <><Field name="email" label="Account email" type="email" state={s} required /><Field as="select" name="role" label="Role" state={s} defaultValue="support">{Object.entries(ROLES).map(([v, n]) => <option key={v} value={v}>{n}</option>)}<option value="none">No admin access</option></Field></>}</ActionForm>;
}
export function StoreProducts({ id, name, all, chosen }: { id: string; name: string; all: { id: string; name: string }[]; chosen: string[] }) {
  const [state, run, pending] = useActionState(saveStoreProducts, {});
  return <details className="rounded-2xl bg-[#f6f2fd] p-4"><summary className="font-semibold">Products at {name} ({chosen.length} of {all.length})</summary><form action={run} className="mt-3"><input type="hidden" name="id" value={id} /><div className="mb-4 grid gap-x-6 sm:grid-cols-2">{all.map((p) => <label key={p.id} className="flex min-h-10 items-center gap-2.5"><input type="checkbox" className="check" name="products" value={p.id} defaultChecked={chosen.includes(p.id)} />{p.name}</label>)}</div><Submit pending={pending} className="btn-grape btn-sm">Save list</Submit>{state.message && <span role="status" className="ml-3 font-semibold text-good">{state.message}</span>}</form></details>;
}
export function CheckPayment({ id }: { id: string }) {
  const [state, run, pending] = useActionState(checkPayment, {});
  return <form action={run} className="mt-4 grid justify-items-start gap-3"><input type="hidden" name="id" value={id} /><Submit pending={pending} className="btn-line btn-sm text-grape">Check with Razorpay</Submit><Notice state={state} /></form>;
}
