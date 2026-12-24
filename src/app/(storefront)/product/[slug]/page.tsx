import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { day } from "@/lib/format";
import { absolute, breadcrumbs, JsonLd, seo } from "@/lib/seo";
import { isHosted } from "@/lib/db";
import { getProduct, listProducts, listReviews, relatedProducts, type Product } from "@/services/catalogue";
import { BuyBox } from "@/components/products/buy-box";
import { Gallery } from "@/components/products/gallery";
import { ProductCard } from "@/components/products/product-card";
import { ReviewGate } from "@/components/forms/review-gate";
import { Stagger } from "@/components/animations/motion";
import { Badge, Breadcrumbs, Stars } from "@/components/ui/bits";

/** "Mango Magic mango ice cream" reads badly, so words already in the name are not repeated. */
const searchName = (p: Product) => { const kind = p.categories.some((c) => c.slug === "cakes") || /ice cream/i.test(p.name) ? "" : "ice cream"; const flavour = p.flavour && !p.name.toLowerCase().includes(p.flavour.name.toLowerCase().split(" ")[0]) ? p.flavour.name.toLowerCase() : ""; const tail = [flavour, kind].filter(Boolean).join(" "); return tail ? `${p.name}: ${tail}` : p.name; };
export const generateStaticParams = async () => (isHosted ? (await listProducts({ limit: 200 })).map((p) => ({ slug: p.slug })) : []);
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const p = await getProduct((await params).slug);
  return p ? seo(p.seo_title || searchName(p), p.seo_description || `${p.description} Order ${p.name} online for delivery or store pickup.`, `/product/${p.slug}`, p.images[0] ? `/og/${p.slug}` : undefined) : {};
}
const Fold = ({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) => <details className="fold border-t-2 border-line" open={open}><summary>{title}<Plus aria-hidden className="text-pink-ink" /></summary><div className="pb-6 text-[1.05rem]">{children}</div></details>;

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [reviews, related] = await Promise.all([listReviews(p.id), relatedProducts(p)]);
  const category = p.categories[0];
  const prices = p.variants.map((v) => v.price / 100);
  return (
    <>
      <JsonLd data={{ "@graph": [breadcrumbs([["Ice creams", "/shop"], ...(category ? [[category.name, `/shop/${category.slug}`] as [string, string]] : []), [p.name, `/product/${p.slug}`]]), {
        "@type": "Product", "@id": absolute(`/product/${p.slug}#product`), name: p.name, description: p.description, category: category?.name, image: p.images.map((i) => absolute(i.url)), brand: { "@type": "Brand", name: "Malik Ice Cream" },
        // Placeholder prices are kept out of search results.
        ...(!p.is_placeholder && { offers: { "@type": "AggregateOffer", priceCurrency: "INR", lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length, availability: `https://schema.org/${p.in_stock ? "InStock" : "OutOfStock"}`, url: absolute(`/product/${p.slug}`) } }),
        ...(p.rating && { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.review_count }, review: reviews.slice(0, 5).map((r) => ({ "@type": "Review", author: { "@type": "Person", name: r.name }, datePublished: new Date(r.created_at).toISOString().slice(0, 10), reviewBody: r.body, reviewRating: { "@type": "Rating", ratingValue: r.rating } })) }),
      }] }} />
      <div className="wrap pb-20 pt-14 lg:pt-20">
        <Breadcrumbs trail={[{ name: "Home", href: "/" }, { name: "Ice creams", href: "/shop" }, ...(category ? [{ name: category.name, href: `/shop/${category.slug}` }] : []), { name: p.name }]} />
        <div className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="min-w-0 md:sticky md:top-28 md:self-start"><Gallery images={p.images} colour={p.flavour?.colour ?? "#FFDBE8"} name={p.name} /></div>
          <div>
            <div className="flex flex-wrap gap-2">{p.flavour && <Link href={`/flavours/${p.flavour.slug}`} className="tag hover:underline" style={{ background: p.flavour.colour, color: p.flavour.ink }}>{p.flavour.name}</Link>}{p.is_bestseller && <Badge tone="grape">Best seller</Badge>}{p.counts_for_combo && <Badge tone="mango">2 + 1 free</Badge>}</div>
            <h1 className="h-xl mt-3">{p.name}</h1>
            <Stars value={p.rating} count={p.review_count} className="mt-3" />
            <p className="mb-7 mt-4 text-xl leading-relaxed">{p.description}</p>
            <BuyBox product={{ id: p.id, name: p.name, variants: p.variants }} />
            {p.is_placeholder && <p className="mt-4 text-sm text-soft">Sample price and stock. The shop sets the real ones before opening.</p>}
            <div className="mt-9 border-b-2 border-line">
              <Fold title="Ingredients" open>{p.ingredients ?? <Missing what="ingredient list" />}</Fold>
              <Fold title="Allergens" open>{p.allergens ?? <><Missing what="allergen information" /> <strong>Do not assume it is free of milk, nuts, gluten or anything else.</strong></>}</Fold>
              <Fold title="Nutrition">{p.nutrition && Object.keys(p.nutrition).length ? <dl className="grid max-w-sm gap-1.5">{Object.entries(p.nutrition).map(([k, v]) => <div key={k} className="flex justify-between border-b border-line pb-1.5"><dt>{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl> : <Missing what="nutrition information" />}</Fold>
              {p.storage && <Fold title="Storage">{p.storage}</Fold>}
            </div>
          </div>
        </div>
      </div>
      <section aria-labelledby="reviews" className="later bg-white py-20"><div className="wrap grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <div><h2 id="reviews" className="h-lg">Reviews</h2>
          {reviews.length ? <ul className="mt-6 divide-y divide-line">{reviews.map((r) => <li key={r.id} className="py-6"><div className="flex flex-wrap items-center gap-3"><Stars value={r.rating} /><strong>{r.name}</strong>{r.is_verified && <Badge tone="good">Verified order</Badge>}<span className="text-sm text-soft">{day(r.created_at)}</span></div><p className="mt-2 text-lg">{r.body}</p></li>)}</ul> : <p className="mt-4 text-lg text-soft">No reviews yet. If you have tried it, you can write the first.</p>}</div>
        <div className="rounded-panel bg-cream p-7 md:p-9"><h3 className="h-md mb-5">Write a review</h3><ReviewGate products={[{ id: p.id, name: p.name }]} back={`/product/${p.slug}`} text="Reviews come from customers with an account." /></div>
      </div></section>
      <section aria-labelledby="related" className="later wrap py-20"><h2 id="related" className="h-lg mb-8">Goes well with</h2><Stagger className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">{related.map((r) => <ProductCard key={r.id} product={r} />)}</Stagger></section>
    </>
  );
}
const Missing = ({ what }: { what: string }) => <>The {what} for this product has not been published yet. Please <Link href="/contact" className="link">contact us</Link> before ordering if you need it.</>;
