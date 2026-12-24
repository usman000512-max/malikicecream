"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { deleteAddressAction, saveAddressAction } from "@/app/actions";
import { Badge } from "@/components/ui/bits";
import { Dialog } from "@/components/ui/dialog";
import type { Address } from "@/app/(storefront)/checkout/page";
import { ActionForm, Field } from "./form";
export function AddressBook({ addresses, name, phone }: { addresses: Address[]; name: string; phone: string }) {
  const [edit, setEdit] = useState<Address | "new" | null>(null); const a = edit === "new" ? null : edit;
  return (<>
    <ul className="grid gap-5 md:grid-cols-2">{addresses.map((x) => <li key={x.id} className="sheet p-7"><div className="flex items-center justify-between"><h2 className="h-md">{x.label}</h2>{x.is_default && <Badge>Default</Badge>}</div><p className="mt-3">{x.name}<br />{[x.line1, x.line2].filter(Boolean).join(", ")}<br />{x.city}, {x.state} {x.pincode}<br />{x.phone}</p>
      <div className="mt-4 flex gap-2"><button type="button" className="btn btn-sm btn-line text-grape" onClick={() => setEdit(x)}><Pencil size={16} aria-hidden />Edit</button><form action={deleteAddressAction}><input type="hidden" name="id" value={x.id} /><button className="btn btn-sm text-bad hover:bg-[#ffe1e1]" aria-label={`Delete address ${x.label}`}><Trash2 size={16} aria-hidden />Delete</button></form></div></li>)}
      <li><button type="button" onClick={() => setEdit("new")} className="flex h-full min-h-44 w-full flex-col items-center justify-center gap-2 rounded-card border-3 border-dashed border-[#9d8fb5] font-display text-xl font-bold text-grape hover:bg-lilac"><Plus aria-hidden />Add an address</button></li></ul>
    <Dialog open={edit !== null} onClose={() => setEdit(null)} title={a ? "Edit address" : "New address"} className="!max-w-2xl"><div className="overflow-y-auto px-6 pb-7">
      <ActionForm action={saveAddressAction} submit="Save address" onDone={() => setEdit(null)} className="grid gap-4 sm:grid-cols-2 [&>:last-child]:sm:col-span-2">{(s) => <>{a && <input type="hidden" name="id" value={a.id} />}
        <Field name="label" label="Call it" state={s} defaultValue={a?.label ?? "Home"} required /><Field name="name" label="Name for delivery" state={s} defaultValue={a?.name ?? name} required autoComplete="name" />
        <Field name="line1" label="House number and street" state={s} defaultValue={a?.line1} required autoComplete="address-line1" /><Field name="line2" label="Area or landmark" state={s} defaultValue={a?.line2} autoComplete="address-line2" />
        <Field name="city" label="City" state={s} defaultValue={a?.city} required autoComplete="address-level2" /><Field name="state" label="State" state={s} defaultValue={a?.state} required autoComplete="address-level1" />
        <Field name="pincode" label="PIN code" state={s} defaultValue={a?.pincode} required inputMode="numeric" autoComplete="postal-code" /><Field name="phone" label="Phone" type="tel" state={s} defaultValue={a?.phone ?? phone} required autoComplete="tel" />
        <label className="flex min-h-11 items-center gap-3 font-semibold sm:col-span-2"><input type="checkbox" name="is_default" value="1" className="check" defaultChecked={a?.is_default} />Use this one by default</label></>}</ActionForm></div></Dialog>
  </>);
}
