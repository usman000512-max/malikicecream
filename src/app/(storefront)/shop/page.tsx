import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { CataloguePage, shopHref, type ShopQuery } from "@/components/products/catalogue-page";
import { seo } from "@/lib/seo";
import { listCategories } from "@/services/catalogue";

type Params = Record<string, string | string[] | undefined>;
type Props = { searchParams: Promise<Params> };
const text = (v: string | string[] | undefined) => (typeof v === "string" ? v.slice(0, 80) : undefined) || undefined;
const read = (sp: Params): { q: ShopQuery; page: number } => ({
  q: { q: text(sp.q), category: text(sp.category), flavour: text(sp.flavour), min: text(sp.min), max: text(sp.max), stock: text(sp.stock), sort: text(sp.sort), offer: text(sp.offer) },
  page: Math.max(1, Math.min(500, Math.trunc(Number(text(sp.page))) || 1)),
});
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q, page } = read(await searchParams);
  const filtered = Object.values(q).some(Boolean);
  const title = q.offer === "cups" ? "Ice cream cups in the 2 + 1 offer" : q.q ? `Search: ${q.q}` : `All ice creams: cups, cones, tubs and cakes${page > 1 ? `, page ${page}` : ""}`;
  const base = seo(title, "Browse every Malik ice cream by category, flavour and price: cups, cones, sundaes, family tubs and ice cream cakes. Delivery or store pickup.", filtered ? "/shop" : shopHref({}, page));
  // Search and filter combinations are endless. Search engines get the clean category and flavour pages instead.
  return filtered ? { ...base, robots: { index: false, follow: true } } : base;
}
export default async function Shop({ searchParams }: Props) {
  const { q, page } = read(await searchParams);
  const category = q.category ? (await listCategories()).find((c) => c.slug === q.category) : undefined;
  if (category && shopHref(q, page) === `/shop/${category.slug}`) permanentRedirect(`/shop/${category.slug}`);
  return <CataloguePage q={q} page={page} category={category} />;
}
