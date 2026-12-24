"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { deleteRecord, saveRecord } from "@/app/admin/actions";
import { ActionForm, Field } from "@/components/forms/form";
import { Dialog } from "@/components/ui/dialog";
import { RESOURCES, type FieldDef, type Resource, type ResourceKey } from "@/lib/resources";

type Rec = Record<string, unknown> & { id: string };
export type Lookups = Partial<Record<string, { id: string; name: string }[]>>;
const show = (f: FieldDef, r?: Rec): string => {
  const v = r?.[f.name];
  if (!r) return f.initial ?? "";
  if (v === null || v === undefined) return "";
  if (f.type === "money") return String(Number(v) / 100);
  if (f.type === "date") return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(v as string));
  if (f.type === "time") return String(v).slice(0, 5);
  if (f.name === "value" && r.kind === "fixed") return String(Number(v) / 100);
  return String(v);
};
export function RecordEditor({ resource, record, lookups = {} }: { resource: ResourceKey; record?: Rec; lookups?: Lookups }) {
  const [open, setOpen] = useState(false);
  const [sure, setSure] = useState(false);
  const r: Resource = RESOURCES[resource];
  const name = String(record?.name ?? record?.title ?? record?.label ?? record?.question ?? r.one);
  return (
    <span className="inline-flex justify-end gap-1">
      {record ? <button type="button" className="icon-btn text-grape" onClick={() => setOpen(true)} aria-label={`Edit ${name}`}><Pencil size={18} aria-hidden /></button> : <button type="button" className="btn btn-grape btn-sm" onClick={() => setOpen(true)}><Plus size={18} aria-hidden />Add {r.one}</button>}
      {record && <button type="button" className="icon-btn text-bad" onClick={() => setSure(true)} aria-label={`Delete ${name}`}><Trash2 size={18} aria-hidden /></button>}
      <Dialog open={open} onClose={() => setOpen(false)} title={record ? `Edit ${r.one}` : `New ${r.one}`} className="!max-w-3xl !text-left"><div className="overflow-y-auto px-6 pb-7">
        <ActionForm action={saveRecord} submit="Save" onDone={() => setOpen(false)} className="grid gap-4 sm:grid-cols-2 [&>:last-child]:sm:col-span-2">
          {(s) => <><input type="hidden" name="_resource" value={resource} />{record && <input type="hidden" name="id" value={record.id} />}
            {r.fields.map((f) => {
              const c = f.wide ? "sm:col-span-2" : ""; const base = { name: f.name, label: f.label, state: s, hint: f.hint, className: c, required: f.required };
              if (f.type === "bool") return <label key={f.name} className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" name={f.name} value="1" className="check" defaultChecked={record ? Boolean(record[f.name]) : f.initial === "1"} />{f.label}</label>;
              if (f.type === "select" || f.type === "lookup") return <Field key={f.name} {...base} as="select" defaultValue={show(f, record) || f.options?.[0][0]}>{f.type === "lookup" && <option value="">None</option>}{(f.options ?? (lookups[f.lookup!] ?? []).map((o) => [o.id, o.name] as [string, string])).map(([v, n]) => <option key={v} value={v}>{n}</option>)}</Field>;
              if (f.type === "image") return <Field key={f.name} {...base} type="file" accept="image/webp,image/png,image/jpeg" hint={record?.[f.name] ? "Leave empty to keep the current picture" : "WebP, PNG or JPG, up to 5 MB"} />;
              if (f.type === "textarea") return <Field key={f.name} {...base} as="textarea" defaultValue={show(f, record)} />;
              return <Field key={f.name} {...base} type={{ colour: "color", date: "date", time: "time" }[f.type as string] ?? "text"} inputMode={f.type === "number" ? "numeric" : f.type === "money" ? "decimal" : undefined} defaultValue={show(f, record)} hint={f.hint ?? (f.type === "slug" ? "Made from the name if left empty" : undefined)} />;
            })}</>}
        </ActionForm></div></Dialog>
      <Dialog open={sure} onClose={() => setSure(false)} title={`Delete ${r.one}?`} className="!max-w-md !text-left"><form action={async (f) => { await deleteRecord(f); setSure(false); }} className="px-6 pb-7"><input type="hidden" name="_resource" value={resource} /><input type="hidden" name="id" value={record?.id} /><p><strong>{name}</strong> will be deleted for good. {r.deleteNote}</p><div className="mt-5 flex gap-3"><button className="btn btn-sm bg-bad text-white">Delete</button><button type="button" className="btn btn-sm btn-line" onClick={() => setSure(false)}>Keep it</button></div></form></Dialog>
    </span>
  );
}
