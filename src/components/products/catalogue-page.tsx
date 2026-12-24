import Link from "next/link";
import { breadcrumbs, absolute, JsonLd } from "@/lib/seo";
import { plural } from "@/lib/format";
import { listCategories, listFlavours, listProducts, type Category } from "@/services/catalogue";
import { Stagger } from "@/components/animations/motion";
import { Drip } from "@/components/ui/drip";
import { Empty, PageHead, Pagination } from "@/components/ui/bits";
import { Markdown } from "@/components/ui/markdown";
import { CATEGORY_GUIDES } from "@/lib/guides";
import { Filters } from "./filters";
import { ProductCard } from "./product-card";

export type ShopQuery = { q?: string; category?: string; flavour?: string; min?: string; max?: string; stock?: string; sort?: string; offer?: string };
const PER_PAGE = 9;
const rupees = (v?: string) => (v && /^\d{1,6}$/.test(v) ? Number(v) * 100 : undefined);
/** A category on its own has a clean address. Anything more specific uses the query string. */
export const shopHref = (q: ShopQuery, page = 1) => {
  const { category, ...rest } = q;
  const others = Object.entries(rest).filter(([, v]) => v) as [string, string][];
  if (page > 1) others.push(["page", String(page)]);
  if (category && !others.length) return `/shop/${category}`;
  const all = category ? [["category", category], ...others] : others;
  return all.length ? `/shop?${new URLSearchParams(all)}` : "/shop";
};
export async function CataloguePage({ q, page, category }: { q: ShopQuery; page: number; category?: Category }) {
  const [categories, flavours, products] = await Promise.all([listCategories(), listFlavours(), listProducts({
    search: q.q, category: q.category, flavour: q.flavour, min: rupees(q.min), max: rupees(q.max), inStock: q.stock === "1", combo: q.offer === "cups", sort: q.sort, limit: PER_PAGE, offset: (page - 1) * PER_PAGE })]);
  const total = products[0]?.total ?? 0;
  const title = q.q ? `Results for “${q.q}”` : q.offer === "cups" ? "Pick three cups, pay for two" : category?.name ?? "All ice creams";
  const plain = Object.entries(q).every(([k, v]) => !v || k === "category" || k === "sort");
  const guide = category && plain && page === 1 ? category.guide || CATEGORY_GUIDES[category.slug] : "";
  return (
    <>
      <JsonLd data={{ "@graph": [breadcrumbs([["Ice creams", "/shop"], ...(category ? [[category.name, `/shop/${category.slug}`] as [string, string]] : [])]), ...(products.length ? [{ "@type": "ItemList", name: title, numberOfItems: total, itemListElement: products.map((p, i) => ({ "@type": "ListItem", position: (page - 1) * PER_PAGE + i + 1, name: p.name, url: absolute(`/product/${p.slug}`) })) }] : [])] }} />
      <PageHead title={title} text={q.q ? undefined : category?.description ?? "Cups for one, tubs for the freezer and cakes for a crowd."} trail={[{ name: "Ice creams", href: category ? "/shop" : undefined }, ...(category ? [{ name: category.name }] : [])]} />
      <Drip from="var(--color-grape)" to="var(--color-cream)" />
      <div className="wrap grid gap-10 pb-16 lg:grid-cols-[17rem_1fr]">
        <Filters categories={categories.map(({ slug, name }) => ({ slug, name }))} flavours={flavours.map(({ slug, name, colour }) => ({ slug, name, colour }))} current={q} total={total} />
        <div className="min-w-0">
          <p className="mb-5 font-semibold text-soft" role="status">{plural(total, "product")}</p>
          {products.length ? <Stagger id={JSON.stringify([q, page])} className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">{products.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 2} level={2} />)}</Stagger>
            : <Empty title="No ice cream matches that" text="Try fewer filters or a different word."><Link href="/shop" className="btn btn-pink">Clear everything</Link></Empty>}
          <Pagination page={page} pages={Math.ceil(total / PER_PAGE)} href={(n) => shopHref(q, n)} />
          {guide && <section aria-label={`About ${category!.name.toLowerCase()}`} className="mt-16 rounded-panel bg-white p-7 md:p-10"><Markdown text={guide} /></section>}
        </div>
      </div>
    </>
  );
}
