import Link from "next/link";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { inr, plural } from "@/lib/format";

export function Stars({ value, count, className = "" }: { value: number | null; count?: number; className?: string }) {
  if (!value) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${className}`}>
      <span className="flex" role="img" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={16} aria-hidden className={n <= Math.round(value) ? "fill-mango text-[#a86f00]" : "text-soft"} />)}
      </span>
      {count !== undefined && <span>{value} from {plural(count, "review")}</span>}
    </span>
  );
}
export function Price({ paise, from, className = "" }: { paise: number; from?: boolean; className?: string }) {
  return <span className={`font-display font-bold tabular-nums ${className}`}>{from && <span className="text-[0.8em] font-semibold">From </span>}{inr(paise)}</span>;
}
const TONES = {
  mango: "bg-mango text-ink", pink: "bg-blush text-pink-ink", grape: "bg-grape text-white", lilac: "bg-lilac text-grape",
  good: "bg-[#d9f3e3] text-good", bad: "bg-[#ffe1e1] text-bad", plain: "bg-white text-ink",
};
export type Tone = keyof typeof TONES;
export const Badge = ({ tone = "lilac", children }: { tone?: Tone; children: React.ReactNode }) => <span className={`tag ${TONES[tone]}`}>{children}</span>;
export const SampleTag = ({ children = "Sample content" }: { children?: React.ReactNode }) => <Badge tone="lilac">{children}</Badge>;

export function Breadcrumbs({ trail, dark }: { trail: { name: string; href?: string }[]; dark?: boolean }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-sm font-medium ${dark ? "text-white/85" : "text-ink"}`}>
      <ol className="flex flex-wrap items-center gap-x-1.5">
        {trail.map((t, i) => (
          <li key={t.name} className="flex items-center gap-1.5">
            {t.href ? <Link href={t.href} className="py-1 hover:underline">{t.name}</Link> : <span aria-current="page" className={dark ? "text-white" : "text-ink"}>{t.name}</span>}
            {i < trail.length - 1 && <ChevronRight size={14} aria-hidden />}
          </li>
        ))}
      </ol>
    </nav>
  );
}
export function Empty({ image = "/graphics/scoop-strawberry.webp", title, text, children, page }: { image?: string; page?: boolean; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-lg py-14 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" width={140} height={140} className="mx-auto mb-6 h-32 w-auto" />
      {page ? <h1 className="h-lg">{title}</h1> : <h2 className="h-md">{title}</h2>}
      <p className="mt-3 text-soft">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
export function Pagination({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages < 2) return null;
  return (
    <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-2">
      {page > 1 && <Link className="icon-btn text-grape" href={href(page - 1)} aria-label="Previous page"><ChevronLeft aria-hidden /></Link>}
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <Link key={n} href={href(n)} aria-current={n === page ? "page" : undefined} aria-label={`Page ${n}`}
          className={`grid h-11 w-11 place-items-center rounded-full font-display text-lg font-bold ${n === page ? "bg-grape text-white" : "text-grape hover:bg-lilac"}`}>{n}</Link>
      ))}
      {page < pages && <Link className="icon-btn text-grape" href={href(page + 1)} aria-label="Next page"><ChevronRight aria-hidden /></Link>}
    </nav>
  );
}
/** Short headline block used at the top of inner pages. */
export function PageHead({ title, text, trail, children }: { title: string; text?: string; trail?: { name: string; href?: string }[]; children?: React.ReactNode }) {
  return (
    <div className="on-dark bg-grape text-white">
      <div className="wrap pb-6 pt-14 lg:pt-20">
        {trail && <Breadcrumbs dark trail={[{ name: "Home", href: "/" }, ...trail]} />}
        <h1 className="h-xl mt-4 max-w-4xl">{title}</h1>
        {text && <p className="mt-4 max-w-2xl text-lg text-white/90">{text}</p>}
        {children}
      </div>
    </div>
  );
}
