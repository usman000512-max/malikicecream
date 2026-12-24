"use client";
import { useState } from "react";
import { ArrowUp, Plus, Trash2 } from "lucide-react";
import { deleteProduct, saveProduct } from "@/app/admin/actions";
import { ActionForm, Field } from "@/components/forms/form";
import { Dialog } from "@/components/ui/dialog";
import { Panel } from "./ui";

export type EditProduct = { id: string; name: string; slug: string; short_description: string; description: string; flavour_id: string | null; ingredients: string | null; allergens: string | null; nutrition: Record<string, string> | null; storage: string | null; seo_title: string; seo_description: string; status: string; is_featured: boolean; is_bestseller: boolean; counts_for_combo: boolean; is_placeholder: boolean; sort: number; categories: string[]; images: { url: string; alt: string }[]; variants: { id: string; name: string; price: number; sku: string | null; stock: number; low: number }[] };
type Option = { id: string; name: string };
type Size = { key: number; id: string | null; name: string; price: string; sku: string; stock: string; was: number; low: string };
let keys = 0;
const blank = (): Size => ({ key: ++keys, id: null, name: "", price: "", sku: "", stock: "0", was: 0, low: "5" });

export function ProductForm({ product: p, categories, flavours }: { product?: EditProduct; categories: Option[]; flavours: Option[] }) {
  const [sizes, setSizes] = useState<Size[]>(() => p?.variants.map((v) => ({ key: ++keys, id: v.id, name: v.name, price: String(v.price / 100), sku: v.sku ?? "", stock: String(v.stock), was: v.stock, low: String(v.low) })) ?? [blank()]);
  const [images, setImages] = useState(p?.images ?? []);
  const [sure, setSure] = useState(false);
  const edit = (key: number, change: Partial<Size>) => setSizes((all) => all.map((s) => (s.key === key ? { ...s, ...change } : s)));
  return (<>
    <ActionForm action={saveProduct} submit={p ? "Save product" : "Create product"} className="grid gap-6" footer={p && <button type="button" className="btn btn-line text-bad" onClick={() => setSure(true)}>Delete product</button>}>
      {(s) => <>
        {p && <input type="hidden" name="id" value={p.id} />}<input type="hidden" name="variants" value={JSON.stringify(sizes)} /><input type="hidden" name="images" value={JSON.stringify(images)} />
        <Panel title="Basics"><div className="grid gap-5 sm:grid-cols-2">
          <Field name="name" label="Name" state={s} required defaultValue={p?.name} /><Field name="slug" label="Web address" state={s} defaultValue={p?.slug} hint="Made from the name if left empty" />
          <Field name="short_description" label="Short line for cards" state={s} defaultValue={p?.short_description} className="sm:col-span-2" /><Field as="textarea" name="description" label="Description" state={s} defaultValue={p?.description} className="sm:col-span-2" />
          <Field as="select" name="flavour_id" label="Flavour" state={s} defaultValue={p?.flavour_id}><option value="">None</option>{flavours.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</Field>
          <Field as="select" name="status" label="Status" state={s} defaultValue={p?.status ?? "draft"}><option value="draft">Draft, hidden</option><option value="active">On sale</option><option value="archived">Archived, hidden</option></Field>
          <fieldset className="sm:col-span-2"><legend className="label">Categories</legend><div className="flex flex-wrap gap-x-6">{categories.map((c) => <label key={c.id} className="flex min-h-11 items-center gap-2.5"><input type="checkbox" className="check" name="categories" value={c.id} defaultChecked={p?.categories.includes(c.id)} />{c.name}</label>)}</div></fieldset>
        </div></Panel>
        <Panel title="Sizes, prices and stock">
          <div className="grid gap-4">{sizes.map((x, i) => <fieldset key={x.key} className="grid grid-cols-2 items-end gap-3 rounded-2xl bg-[#f6f2fd] p-4 md:grid-cols-[1.6fr_1fr_1fr_1fr_1.4fr_auto]"><legend className="sr-only">Size {i + 1}</legend>
            {([["name", "Size", "text"], ["price", "Price (₹)", "decimal"], ["stock", "In stock", "numeric"], ["low", "Warn at", "numeric"], ["sku", "SKU", "text"]] as const).map(([k, label, mode]) => <label key={k} className="field"><span>{label}</span><input className="input" inputMode={mode} value={x[k]} onChange={(e) => edit(x.key, { [k]: e.target.value })} /></label>)}
            <button type="button" className="icon-btn text-bad" disabled={sizes.length === 1} onClick={() => setSizes((a) => a.filter((y) => y.key !== x.key))} aria-label={`Remove size ${x.name || i + 1}`}><Trash2 size={18} aria-hidden /></button></fieldset>)}</div>
          {s.errors?.variants && <p role="alert" className="mt-3 font-semibold text-bad">{s.errors.variants}</p>}
          <button type="button" className="btn btn-line btn-sm mt-4 text-grape" onClick={() => setSizes((a) => [...a, blank()])}><Plus size={18} aria-hidden />Add a size</button>
        </Panel>
        <Panel title="Photos"><p className="mb-4 text-soft">The first photo is the main one. Transparent WebP or PNG looks best on the coloured cards.</p>
          <ul className="grid gap-4 sm:grid-cols-2">{images.map((im, i) => <li key={im.url} className="flex gap-4 rounded-2xl bg-[#f6f2fd] p-3">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={im.url} alt="" className="h-24 w-24 flex-none rounded-xl bg-lilac object-contain" /><div className="min-w-0 flex-1"><label className="field text-sm"><span>Describe the photo</span><input className="input" value={im.alt} onChange={(e) => setImages((a) => a.map((y, j) => (j === i ? { ...y, alt: e.target.value } : y)))} /></label><div className="mt-1 flex"><button type="button" className="icon-btn text-grape" disabled={i === 0} onClick={() => setImages((a) => { const n = [...a]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; })} aria-label="Move earlier"><ArrowUp size={18} aria-hidden /></button><button type="button" className="icon-btn text-bad" onClick={() => setImages((a) => a.filter((_, j) => j !== i))} aria-label="Remove photo"><Trash2 size={18} aria-hidden /></button></div></div></li>)}</ul>
          <Field name="files" label="Add photos" type="file" multiple accept="image/webp,image/png,image/jpeg" state={s} hint="WebP, PNG or JPG, up to 5 MB in total per save. They are resized and converted for you" className="mt-5" />
        </Panel>
        <Panel title="Food information"><p className="mb-4 text-soft">Only enter what you have confirmed. Anything left empty shows as “not published yet” on the product page.</p><div className="grid gap-5 sm:grid-cols-2">
          <Field as="textarea" name="ingredients" label="Ingredients" state={s} defaultValue={p?.ingredients} /><Field as="textarea" name="allergens" label="Allergens" state={s} defaultValue={p?.allergens} />
          <Field as="textarea" name="nutrition" label="Nutrition" state={s} defaultValue={p?.nutrition ? Object.entries(p.nutrition).map(([k, v]) => `${k}: ${v}`).join("\n") : ""} hint="One per line, like Energy: value" /><Field as="textarea" name="storage" label="Storage" state={s} defaultValue={p?.storage} /></div></Panel>
        <Panel title="Search engines"><div className="grid gap-5"><Field name="seo_title" label="Search title" state={s} defaultValue={p?.seo_title} maxLength={120} hint="Up to about 60 characters. Leave empty to use the product name and flavour." /><Field as="textarea" name="seo_description" label="Search description" state={s} defaultValue={p?.seo_description} maxLength={300} hint="Up to about 155 characters. Leave empty to use the description." /></div></Panel>
        <Panel title="Where it shows"><div className="grid gap-x-6 sm:grid-cols-2">{([["is_bestseller", "Best seller", p?.is_bestseller], ["is_featured", "Feature on the home page", p?.is_featured], ["counts_for_combo", "Counts towards the cup offer", p?.counts_for_combo], ["is_placeholder", "Price is a placeholder", p?.is_placeholder]] as const).map(([n, l, v]) => <label key={n} className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" className="check" name={n} value="1" defaultChecked={v} />{l}</label>)}</div><Field name="sort" label="Position" state={s} inputMode="numeric" defaultValue={p?.sort ?? 0} className="mt-3 max-w-40" /></Panel>
      </>}
    </ActionForm>
    {p && <Dialog open={sure} onClose={() => setSure(false)} title="Delete product?" className="!max-w-md"><form action={deleteProduct} className="px-6 pb-7"><input type="hidden" name="id" value={p.id} /><p><strong>{p.name}</strong> will be deleted for good, with its reviews. Past orders keep their details. To hide it instead, set the status to Archived.</p><div className="mt-5 flex gap-3"><button className="btn btn-sm bg-bad text-white">Delete</button><button type="button" className="btn btn-sm btn-line" onClick={() => setSure(false)}>Keep it</button></div></form></Dialog>}
  </>);
}
