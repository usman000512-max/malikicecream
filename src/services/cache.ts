import "server-only";
import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { isHosted, query } from "@/lib/db";

const TAG = "site";
/** Remembers rarely changing lists between requests. Off for the local database, which is already instant. */
export function remember<T>(name: string, fn: () => Promise<T>): () => Promise<T> {
  return isHosted ? unstable_cache(fn, [name], { tags: [TAG], revalidate: 300 }) : fn;
}
/** After any admin change: rebuild every public page on its next visit. */
export function refreshSite() {
  revalidateTag(TAG, { expire: 0 });
  revalidatePath("/", "layout");
}
/** After stock moves: always refresh those product pages, and the lists only if something sold out or came back. */
export async function refreshStock(orderId: string) {
  const rows = await query<{ slug: string; edge: boolean }>(
    `select p.slug, bool_or(i.quantity = 0 or i.quantity <= oi.quantity) as edge from order_items oi join products p on p.id = oi.product_id join inventory i on i.variant_id = oi.variant_id where oi.order_id = $1 group by p.slug`, [orderId]);
  if (rows.some((r) => r.edge)) revalidatePath("/", "layout");
  else for (const r of rows) revalidatePath(`/product/${r.slug}`);
}
