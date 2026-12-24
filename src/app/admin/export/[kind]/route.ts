import { requireAdmin } from "@/lib/auth";
import { query, type Row } from "@/lib/db";

const KINDS = {
  orders: ["orders", `select number, to_char(created_at at time zone 'Asia/Kolkata', 'YYYY-MM-DD HH24:MI') as placed, name, phone, email, fulfilment, coalesce(address ->> 'pincode', '') as pincode, status, payment_method, payment_status,
    round(subtotal / 100.0, 2)::text as subtotal, round(discount / 100.0, 2)::text as discount, round(delivery_fee / 100.0, 2)::text as delivery, round(tax_included / 100.0, 2)::text as tax_included, round(total / 100.0, 2)::text as total, coalesce(coupon_code, '') as coupon,
    (select string_agg(quantity || ' x ' || i.name || ' (' || variant_name || ')', '; ') from order_items i where i.order_id = orders.id) as items from orders order by created_at desc limit 20000`],
  newsletter: ["content", "select email, to_char(created_at at time zone 'Asia/Kolkata', 'YYYY-MM-DD') as joined from newsletter_subscribers order by created_at desc limit 50000"],
} as const;
/** Quotes every cell. A leading = + - or @ would run as a formula in Excel, so those get an apostrophe. */
const cell = (v: unknown) => { const s = String(v ?? ""); return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };

export async function GET(_: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!Object.hasOwn(KINDS, kind)) return new Response("Not found", { status: 404 });
  const [permission, sql] = KINDS[kind as keyof typeof KINDS];
  await requireAdmin(permission);
  const rows = await query<Row>(sql);
  const head = rows.length ? Object.keys(rows[0]) : ["empty"];
  const csv = "\uFEFF" + [head, ...rows.map((r) => Object.values(r))].map((r) => r.map(cell).join(",")).join("\r\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="malik-${kind}.csv"`, "Cache-Control": "no-store" } });
}
