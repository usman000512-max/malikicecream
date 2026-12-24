"use client";
import { useState } from "react";
export type Bar = { label: string; value: number; display: string; tick?: string };

/** One series over time: thin bars from zero, a tooltip on hover, focus or tap, and a table for everyone else. */
export function BarChart({ data, title, top }: { data: Bar[]; title: string; top: string }) {
  const [at, setAt] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.value), 1);
  const hot = at === null ? null : data[at];
  if (!data.some((d) => d.value)) return <p className="grid h-56 place-items-center rounded-2xl bg-[#f6f2fd] text-soft">No figures for this period yet.</p>;
  return (
    <figure>
      <figcaption className="sr-only">{title}</figcaption>
      <div className="relative pt-8" onMouseLeave={() => setAt(null)}>
        <span className="absolute left-0 top-0 text-sm text-soft">{top}</span>
        {hot && <p role="status" className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-sm text-white" style={{ left: `clamp(4.5rem, ${((at! + 0.5) / data.length) * 100}%, calc(100% - 4.5rem))` }}><strong>{hot.display}</strong> {hot.label}</p>}
        <div className="flex h-52 border-b border-[#cfc4e4] border-t border-t-[#ece6f5]" aria-hidden>
          {data.map((d, i) => <div key={d.label} className="flex flex-1 items-end justify-center" onMouseEnter={() => setAt(i)} onClick={() => setAt(i)}><span className={`w-[calc(100%-2px)] max-w-6 rounded-t transition-colors ${at === i ? "bg-grape" : "bg-violet"}`} style={{ height: d.value ? `max(3px, ${(d.value / max) * 100}%)` : 0 }} /></div>)}
        </div>
        <div className="mt-1.5 flex text-xs text-soft" aria-hidden>{data.map((d) => <span key={d.label} className="relative h-4 flex-1"><span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{d.tick}</span></span>)}</div>
      </div>
      <details className="mt-3 text-sm"><summary className="font-semibold text-violet">Show as table</summary><div className="mt-2 max-h-64 overflow-y-auto"><table className="table"><thead><tr><th>Day</th><th className="!text-right">Value</th></tr></thead><tbody>{data.map((d) => <tr key={d.label}><td>{d.label}</td><td className="text-right tabular-nums">{d.display}</td></tr>)}</tbody></table></div></details>
    </figure>
  );
}
/** Ranked list with a bar behind each value. */
export function RankBars({ rows }: { rows: { name: string; value: number; display: string; note?: string }[] }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return <ol className="grid gap-4">{rows.map((r) => <li key={r.name}><div className="flex justify-between gap-4"><span className="font-semibold">{r.name}</span><span className="whitespace-nowrap tabular-nums">{r.display}{r.note && <span className="text-soft"> {r.note}</span>}</span></div><div aria-hidden className="mt-1 h-2.5 rounded bg-[#efe9fa]"><div className="h-full rounded bg-violet" style={{ width: `${(r.value / max) * 100}%` }} /></div></li>)}</ol>;
}
