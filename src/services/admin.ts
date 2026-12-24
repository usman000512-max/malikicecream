import "server-only";
import { one, query } from "@/lib/db";
import { isoDay } from "@/lib/format";
import type { Category, Flavour } from "./catalogue";
import type { EditProduct } from "@/components/admin/product-form";

/** Paid money only. Cash orders count once they are delivered. */
const PAID = "payment_status = 'paid'";
const LIVE = "status not in ('cancelled', 'pending_payment')";
const LOCAL_DAY = "(created_at at time zone 'Asia/Kolkata')::date";

export type AdminOrder = { id: string; number: string; name: string; phone: string; status: string; fulfilment: string; payment_method: string; payment_status: string; total: number; created_at: Date; total_rows: number };
export async function overview() {
  const [totals, recent, low, best, tasks] = await Promise.all([
    one<{ orders: number; placed: number; revenue: number; customers: number; today: number; waiting: number }>(`select count(*) filter (where ${LIVE})::int as orders, coalesce(sum(total) filter (where ${LIVE}), 0)::int as placed, coalesce(sum(total) filter (where ${PAID}), 0)::int as revenue,
      (select count(*)::int from profiles) as customers, count(*) filter (where ${LIVE} and ${LOCAL_DAY} = $1::text::date)::int as today, count(*) filter (where status in ('placed', 'preparing'))::int as waiting from orders`, [isoDay()]),
    listOrders({ limit: 6 }), lowStock(), bestSellers(30, 5),
    one<{ placeholders: number; no_allergens: number; reviews: number; messages: number; refunds: number; stores: number; samples: number }>(`select (select count(*)::int from products where is_placeholder and status = 'active') as placeholders, (select count(*)::int from products where allergens is null and status = 'active') as no_allergens,
      (select count(*)::int from reviews where status = 'pending') as reviews, (select count(*)::int from contact_messages where not is_handled) as messages, (select count(*)::int from orders where payment_status = 'refund_due') as refunds, (select count(*)::int from stores where is_placeholder and is_active) as stores, (select count(*)::int from blog_posts where is_sample and status = 'published') as samples`)]);
  return { totals: totals!, recent, low, best, tasks: tasks! };
}
export const lowStock = () => query<{ product_id: string; name: string; variant: string; quantity: number }>("select p.id as product_id, p.name, v.name as variant, i.quantity from inventory i join product_variants v on v.id = i.variant_id join products p on p.id = v.product_id where p.status = 'active' and i.quantity <= i.low_stock_at order by i.quantity, p.name");
export const bestSellers = (days: number, limit: number) => query<{ name: string; units: number; sales: number }>(
  `select i.name, sum(i.quantity)::int as units, sum(i.quantity * i.unit_price)::int as sales from order_items i join orders o on o.id = i.order_id where o.${LIVE} and o.created_at > now() - make_interval(days => $1::int) group by i.name order by units desc, sales desc limit $2::int`, [days, limit]);
export const listOrders = (f: { search?: string; status?: string; payment?: string; limit?: number; offset?: number }) => {
  const p: unknown[] = [], w: string[] = ["true"], bind = (v: unknown) => `$${p.push(v)}`;
  if (f.search) { const s = bind(`%${f.search.replace(/[\\%_]/g, "\\$&")}%`); w.push(`(number ilike ${s} or name ilike ${s} or email ilike ${s} or phone ilike ${s})`); }
  if (f.status) w.push(`status = ${bind(f.status)}`);
  if (f.payment) w.push(`payment_status = ${bind(f.payment)}`);
  return query<AdminOrder>(`select id, number, name, phone, status, fulfilment, payment_method, payment_status, total, created_at, count(*) over ()::int as total_rows from orders where ${w.join(" and ")} order by created_at desc limit ${bind(f.limit ?? 20)}::int offset ${bind(f.offset ?? 0)}::int`, p);
};
export const adminProducts = (search?: string) => query<{ id: string; name: string; slug: string; status: string; flavour: string | null; image: string | null; price_from: number; price_to: number; stock: number; is_placeholder: boolean }>(
  `select p.id, p.name, p.slug, p.status, p.is_placeholder, f.name as flavour, (select url from product_images i where i.product_id = p.id order by sort limit 1) as image,
    coalesce(min(v.price), 0)::int as price_from, coalesce(max(v.price), 0)::int as price_to, coalesce(sum(i.quantity), 0)::int as stock
   from products p left join flavours f on f.id = p.flavour_id left join product_variants v on v.product_id = p.id left join inventory i on i.variant_id = v.id
   where ($1::text is null or p.name ilike '%' || $1::text || '%') group by p.id, f.name order by p.sort, p.name`, [search || null]);
export const adminProduct = (id: string) => one<EditProduct>(
  `select p.*, coalesce((select jsonb_agg(category_id) from product_categories where product_id = p.id), '[]') as categories,
    coalesce((select jsonb_agg(jsonb_build_object('url', url, 'alt', alt) order by sort) from product_images where product_id = p.id), '[]') as images,
    coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'name', v.name, 'price', v.price, 'sku', v.sku, 'stock', coalesce(i.quantity, 0), 'low', coalesce(i.low_stock_at, 5)) order by v.sort) from product_variants v left join inventory i on i.variant_id = v.id where v.product_id = p.id), '[]') as variants
   from products p where p.id::text = $1`, [id]);
export const allCategories = () => query<Category & { products: number }>("select c.*, (select count(*)::int from product_categories where category_id = c.id) as products from categories c order by sort, name");
export const allFlavours = () => query<Flavour & { products: number }>("select f.*, (select count(*)::int from products where flavour_id = f.id) as products from flavours f order by sort, name");
export const adminInventory = () => query<{ id: string; product: string; product_id: string; variant: string; sku: string | null; quantity: number; low_stock_at: number; status: string }>("select v.id, p.name as product, p.id as product_id, v.name as variant, v.sku, i.quantity, i.low_stock_at, p.status from inventory i join product_variants v on v.id = i.variant_id join products p on p.id = v.product_id order by (i.quantity <= i.low_stock_at) desc, p.sort, v.sort");
export const adminCustomers = (search?: string) => query<{ id: string; full_name: string; email: string; phone: string | null; created_at: Date; orders: number; spent: number }>(
  `select p.id, p.full_name, p.email, p.phone, p.created_at, count(o.id) filter (where o.${LIVE})::int as orders, coalesce(sum(o.total) filter (where o.${PAID}), 0)::int as spent
   from profiles p left join orders o on o.user_id = p.id where ($1::text is null or p.full_name ilike '%'||$1::text||'%' or p.email ilike '%'||$1::text||'%' or p.phone ilike '%'||$1::text||'%') group by p.id order by p.created_at desc limit 200`, [search || null]);

export async function report(days: number) {
  const from = isoDay(-(days - 1));
  const [daily, totals, products, customers] = await Promise.all([
    query<{ day: string; revenue: number; orders: number }>(`select d::date::text as day, coalesce(sum(o.total) filter (where o.${PAID}), 0)::int as revenue, count(o.id) filter (where o.${LIVE})::int as orders
      from generate_series($1::text::date, $2::text::date, interval '1 day') d left join orders o on (o.created_at at time zone 'Asia/Kolkata')::date = d::date group by d order by d`, [from, isoDay()]),
    one<{ revenue: number; orders: number; average: number; cancelled: number; discount: number }>(`select coalesce(sum(total) filter (where ${PAID}), 0)::int as revenue, count(*) filter (where ${LIVE})::int as orders, coalesce(avg(total) filter (where ${LIVE}), 0)::int as average, count(*) filter (where status = 'cancelled')::int as cancelled, coalesce(sum(discount) filter (where ${LIVE}), 0)::int as discount from orders where ${LOCAL_DAY} >= $1::text::date`, [from]),
    bestSellers(days, 10),
    one<{ joined: number; ordering: number; returning: number }>(`with c as (select phone, count(*) as n, max(created_at) as latest from orders where ${LIVE} group by phone) select (select count(*)::int from profiles where (created_at at time zone 'Asia/Kolkata')::date >= $1::text::date) as joined, count(*)::int as ordering, count(*) filter (where n > 1)::int as returning from c where (latest at time zone 'Asia/Kolkata')::date >= $1::text::date`, [from])]);
  return { daily, totals: totals!, products, customers: customers! };
}
