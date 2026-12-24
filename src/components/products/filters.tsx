"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";

type Q = { q?: string; category?: string; flavour?: string; min?: string; max?: string; stock?: string; sort?: string; offer?: string };
const SORTS = [["popular", "Best sellers first"], ["price-asc", "Price, low to high"], ["price-desc", "Price, high to low"], ["name", "Name, A to Z"], ["newest", "Newest"]];

export function Filters({ categories, flavours, current, total }: { categories: { slug: string; name: string }[]; flavours: { slug: string; name: string; colour: string }[]; current: Q; total: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const go = (change: Partial<Q>) => {
    const next = Object.entries({ ...current, ...change }).filter(([, v]) => v) as [string, string][];
    const url = next.length === 1 && next[0][0] === "category" ? `/shop/${next[0][1]}` : `/shop${next.length ? `?${new URLSearchParams(next)}` : ""}`;
    start(() => router.push(url, { scroll: false }));
  };
  const active = Object.entries(current).filter(([k, v]) => v && k !== "sort").length;
  const pill = (on: boolean) => `inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-semibold transition-colors ${on ? "bg-grape text-white" : "bg-white hover:bg-lilac"}`;
  const panel = (
    <div className={`grid gap-7 transition-opacity ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
      <form key={current.q} role="search" onSubmit={(e) => { e.preventDefault(); go({ q: String(new FormData(e.currentTarget).get("q")).trim() }); }}>
        <label className="field"><span>Search</span><input name="q" type="search" defaultValue={current.q} className="input" placeholder="Try mango or cake" /></label>
      </form>
      <label className="field"><span>Sort by</span><select className="input" value={current.sort ?? "popular"} onChange={(e) => go({ sort: e.target.value === "popular" ? "" : e.target.value })}>{SORTS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>
      <fieldset><legend className="label">Category</legend><div className="flex flex-wrap gap-2">{categories.map((c) => <button key={c.slug} type="button" aria-pressed={current.category === c.slug} className={pill(current.category === c.slug)} onClick={() => go({ category: current.category === c.slug ? "" : c.slug })}>{c.name}</button>)}</div></fieldset>
      <fieldset><legend className="label">Flavour</legend><div className="flex flex-wrap gap-2">{flavours.map((f) => <button key={f.slug} type="button" aria-pressed={current.flavour === f.slug} className={pill(current.flavour === f.slug)} onClick={() => go({ flavour: current.flavour === f.slug ? "" : f.slug })}><span aria-hidden className="h-4 w-4 rounded-full ring-2 ring-white" style={{ background: f.colour }} />{f.name}</button>)}</div></fieldset>
      <form key={`${current.min}-${current.max}`} onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget); go({ min: String(d.get("min")), max: String(d.get("max")) }); }}>
        <fieldset><legend className="label">Price in rupees</legend><div className="flex items-center gap-2"><input className="input" name="min" inputMode="numeric" pattern="[0-9]*" aria-label="Lowest price" placeholder="From" defaultValue={current.min} /><input className="input" name="max" inputMode="numeric" pattern="[0-9]*" aria-label="Highest price" placeholder="To" defaultValue={current.max} /><button className="btn btn-sm btn-grape">Set</button></div></fieldset>
      </form>
      <label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" className="check" checked={current.stock === "1"} onChange={(e) => go({ stock: e.target.checked ? "1" : "" })} />Only show what is in stock</label>
      {active > 0 && <button type="button" className="btn btn-line btn-sm justify-self-start text-grape" onClick={() => start(() => router.push("/shop", { scroll: false }))}>Clear all filters</button>}
    </div>
  );
  return (
    <>
      <aside aria-label="Filters" className="hidden lg:block">{panel}</aside>
      <div className="lg:hidden">
        <button type="button" className="btn btn-grape w-full" onClick={() => setOpen(true)}><SlidersHorizontal size={19} aria-hidden />Search, sort and filter{active > 0 && ` (${active})`}</button>
        <Dialog open={open} onClose={() => setOpen(false)} title="Filters" kind="drawer drawer-left">
          <div className="flex-1 overflow-y-auto px-6 pb-6">{panel}</div>
          <div className="bg-white p-5"><button type="button" className="btn btn-mango w-full" onClick={() => setOpen(false)}>Show {total} {total === 1 ? "product" : "products"}</button></div>
        </Dialog>
      </div>
    </>
  );
}
