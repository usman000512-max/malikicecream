import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { day, inr } from "@/lib/format";
import { AdminHead, None, Panel, Scroll } from "@/components/admin/ui";
import { RecordEditor } from "@/components/admin/record-editor";
import { Badge } from "@/components/ui/bits";
export const metadata = { title: "Offers" };
type C = { id: string; code: string; title: string; kind: string; value: number; buy_qty: number; free_qty: number; auto_apply: boolean; is_active: boolean; starts_at: Date | null; expires_at: Date | null; usage_limit: number | null; used_count: number };
export default async function Promotions() {
  await requireAdmin("promotions"); const list = await query<C>("select * from coupons order by is_active desc, created_at desc"); const now = new Date();
  const what = (c: C) => c.kind === "percent" ? `${c.value}% off` : c.kind === "fixed" ? `${inr(c.value)} off` : `Buy ${c.buy_qty}, get ${c.free_qty} free`;
  const state = (c: C) => !c.is_active ? <Badge>Off</Badge> : c.expires_at && new Date(c.expires_at) < now ? <Badge tone="bad">Ended</Badge> : c.starts_at && new Date(c.starts_at) > now ? <Badge>Starts {day(c.starts_at)}</Badge> : c.usage_limit && c.used_count >= c.usage_limit ? <Badge tone="bad">Used up</Badge> : <Badge tone="good">Live</Badge>;
  return <><AdminHead title="Offers"><RecordEditor resource="coupons" /></AdminHead><Panel><p className="mb-4 text-soft">One offer applies per order. The cart picks whichever saves the customer more. Cup deals count products marked “Counts towards the cup offer”.</p>{list.length ? <Scroll label="Offers"><table className="table"><thead><tr><th>Offer</th><th>Discount</th><th>Status</th><th>Ends</th><th className="!text-right">Used</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{list.map((c) => <tr key={c.id}><td><strong>{c.title}</strong><br /><span className="text-sm text-soft">{c.auto_apply ? "Applies by itself" : c.code}</span></td><td className="whitespace-nowrap">{what(c)}</td><td>{state(c)}</td><td className="whitespace-nowrap">{c.expires_at ? day(c.expires_at) : "No end date"}</td><td className="text-right tabular-nums">{c.used_count}{c.usage_limit && ` of ${c.usage_limit}`}</td><td className="text-right"><RecordEditor resource="coupons" record={c as never} /></td></tr>)}</tbody></table></Scroll> : <None>No offers yet.</None>}</Panel></>;
}
