import "server-only";
import { cache } from "react";
import { remember } from "./cache";
import { one, query } from "@/lib/db";

export type Category = { id: string; slug: string; name: string; description: string; sort: number; is_active: boolean; guide: string; seo_title: string; seo_description: string; updated_at: Date | string };
export type Flavour = { id: string; slug: string; name: string; tagline: string; description: string; colour: string; ink: string; image: string; sort: number; is_active: boolean; guide: string; seo_title: string; seo_description: string; updated_at: Date | string };
export type Variant = { id: string; name: string; price: number; stock: number; low_stock_at: number };
export type Product = {
  id: string; slug: string; name: string; short_description: string; description: string;
  ingredients: string | null; allergens: string | null; nutrition: Record<string, string> | null; storage: string | null;
  seo_title: string; seo_description: string; updated_at: Date | string;
  is_bestseller: boolean; is_featured: boolean; counts_for_combo: boolean; is_placeholder: boolean;
  flavour: { slug: string; name: string; colour: string; ink: string } | null;
  categories: { slug: string; name: string }[];
  images: { url: string; alt: string }[]; variants: Variant[];
  price_from: number; in_stock: boolean; rating: number | null; review_count: number; total: number;
};

const SELECT = `
  select p.id, p.slug, p.name, p.short_description, p.description, p.ingredients, p.allergens, p.nutrition, p.storage, p.seo_title, p.seo_description, p.updated_at,
    p.is_bestseller, p.is_featured, p.counts_for_combo, p.is_placeholder,
    case when f.id is null then null else jsonb_build_object('slug', f.slug, 'name', f.name, 'colour', f.colour, 'ink', f.ink) end as flavour,
    coalesce((select jsonb_agg(jsonb_build_object('slug', c.slug, 'name', c.name) order by c.sort)
      from product_categories pc join categories c on c.id = pc.category_id and c.is_active where pc.product_id = p.id), '[]') as categories,
    coalesce((select jsonb_agg(jsonb_build_object('url', i.url, 'alt', i.alt) order by i.sort) from product_images i where i.product_id = p.id), '[]') as images,
    v.variants, v.price_from, v.in_stock,
    r.rating, r.review_count, count(*) over ()::int as total
  from products p
  left join flavours f on f.id = p.flavour_id
  join lateral (
    select jsonb_agg(jsonb_build_object('id', pv.id, 'name', pv.name, 'price', pv.price, 'stock', coalesce(inv.quantity, 0), 'low_stock_at', coalesce(inv.low_stock_at, 5)) order by pv.sort) as variants,
      min(pv.price) as price_from, bool_or(coalesce(inv.quantity, 0) > 0) as in_stock
    from product_variants pv left join inventory inv on inv.variant_id = pv.id where pv.product_id = p.id and pv.is_active
  ) v on v.variants is not null
  left join lateral (
    select round(avg(rating), 1)::float8 as rating, count(*)::int as review_count from reviews where product_id = p.id and status = 'approved'
  ) r on true
  where p.status = 'active'`;

export type ProductFilter = {
  search?: string; category?: string; flavour?: string; min?: number; max?: number; inStock?: boolean;
  bestseller?: boolean; featured?: boolean; combo?: boolean; ids?: string[]; exclude?: string;
  sort?: string; limit?: number; offset?: number;
};
const SORT: Record<string, string> = {
  popular: "p.is_bestseller desc, p.sort", "price-asc": "v.price_from, p.sort", "price-desc": "v.price_from desc, p.sort",
  name: "p.name", newest: "p.created_at desc, p.sort",
};

export async function listProducts(f: ProductFilter = {}): Promise<Product[]> {
  const params: unknown[] = [];
  const bind = (v: unknown) => `$${params.push(v)}`;
  const where: string[] = [];
  if (f.search) {
    const p = bind(`%${f.search.replace(/[\\%_]/g, "\\$&")}%`);
    where.push(`(p.name ilike ${p} or p.short_description ilike ${p} or p.description ilike ${p} or f.name ilike ${p})`);
  }
  if (f.category) where.push(`exists (select 1 from product_categories pc join categories c on c.id = pc.category_id where pc.product_id = p.id and c.slug = ${bind(f.category)})`);
  if (f.flavour === "seasonal") where.push(`exists (select 1 from product_categories pc join categories c on c.id = pc.category_id where pc.product_id = p.id and c.slug = 'seasonal')`);
  else if (f.flavour) where.push(`f.slug = ${bind(f.flavour)}`);
  if (f.min !== undefined) where.push(`v.price_from >= ${bind(f.min)}::int`);
  if (f.max !== undefined) where.push(`v.price_from <= ${bind(f.max)}::int`);
  if (f.inStock) where.push("v.in_stock");
  if (f.bestseller) where.push("p.is_bestseller");
  if (f.featured) where.push("p.is_featured");
  if (f.combo) where.push("p.counts_for_combo");
  if (f.exclude) where.push(`p.id <> ${bind(f.exclude)}::uuid`);
  if (f.ids) where.push(`p.id::text in (select jsonb_array_elements_text(${bind(JSON.stringify(f.ids))}::text::jsonb))`);
  return query<Product>(
    `${SELECT}${where.map((w) => ` and ${w}`).join("")} order by ${SORT[f.sort ?? "popular"] ?? SORT.popular} limit ${bind(f.limit ?? 48)}::int offset ${bind(f.offset ?? 0)}::int`, params);
}
export const getProduct = cache((slug: string) => one<Product>(`${SELECT} and p.slug = $1`, [slug]));
export async function relatedProducts(p: Product, limit = 4) {
  const cats = p.categories.map((c) => c.slug);
  return query<Product>(`${SELECT} and p.id <> $1::uuid order by
    (f.slug is not distinct from $2::text) desc,
    exists (select 1 from product_categories pc join categories c on c.id = pc.category_id where pc.product_id = p.id and c.slug in (select jsonb_array_elements_text($3::text::jsonb))) desc,
    p.sort limit $4::int`, [p.id, p.flavour?.slug ?? null, JSON.stringify(cats), limit]);
}
export const listCategories = cache(remember("categories", () => query<Category>("select * from categories where is_active order by sort, name")));
export const listFlavours = cache(remember("flavours", () => query<Flavour>("select * from flavours where is_active order by sort, name")));

export type Review = { id: string; name: string; rating: number; body: string; is_verified: boolean; created_at: Date; product_name: string; product_slug: string; image: string | null };
export const listReviews = (productId?: string, limit = 50) => query<Review>(
  `select r.id, r.name, r.rating, r.body, r.is_verified, r.created_at, p.name as product_name, p.slug as product_slug,
     (select url from product_images i where i.product_id = p.id order by sort limit 1) as image
   from reviews r join products p on p.id = r.product_id
   where r.status = 'approved' and ($1::uuid is null or r.product_id = $1::uuid) order by r.created_at desc limit $2::int`, [productId ?? null, limit]);

export type Store = { id: string; slug: string; name: string; address: string | null; city: string | null; pincode: string | null; phone: string | null; hours: string | null; map_url: string | null; offers_pickup: boolean; is_placeholder: boolean; products: { slug: string; name: string }[] };
export const listStores = (pickupOnly = false) => query<Store>(
  `select s.*, coalesce((select jsonb_agg(jsonb_build_object('slug', p.slug, 'name', p.name) order by p.sort)
     from store_products sp join products p on p.id = sp.product_id and p.status = 'active' where sp.store_id = s.id), '[]') as products
   from stores s where s.is_active and (not $1::boolean or s.offers_pickup) order by s.sort, s.name`, [pickupOnly]);

export type Offer = { id: string; code: string; title: string; description: string; kind: string; value: number; auto_apply: boolean; min_subtotal: number; expires_at: Date | null };
export const LIVE_COUPON = "is_active and (starts_at is null or starts_at <= now()) and (expires_at is null or expires_at > now()) and (usage_limit is null or used_count < usage_limit)";
export const listOffers = () => query<Offer>(`select * from coupons where ${LIVE_COUPON} order by auto_apply desc, created_at`);
