import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { day } from "@/lib/format";
import { moderateReview } from "../actions";
import { AdminHead, None, Panel } from "@/components/admin/ui";
import { Badge, Stars } from "@/components/ui/bits";
export const metadata = { title: "Reviews" };
const TABS = [["pending", "To check"], ["approved", "Approved"], ["rejected", "Rejected"]] as const;
export default async function Reviews({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin("reviews"); const sp = await searchParams; const status = TABS.some(([t]) => t === sp.status) ? sp.status! : "pending";
  const list = await query<{ id: string; name: string; rating: number; body: string; is_verified: boolean; created_at: Date; product: string }>("select r.*, p.name as product from reviews r join products p on p.id = r.product_id where r.status = $1 order by r.created_at desc limit 100", [status]);
  return <><AdminHead title="Reviews" /><nav aria-label="Review status" className="mb-5 flex flex-wrap gap-2">{TABS.map(([t, n]) => <Link key={t} href={`/admin/reviews?status=${t}`} aria-current={t === status ? "page" : undefined} className={`rounded-full px-5 py-2.5 font-semibold ${t === status ? "bg-grape text-white" : "bg-white"}`}>{n}</Link>)}</nav><Panel>{list.length ? <ul className="divide-y divide-[#ece6f5]">{list.map((r) => <li key={r.id} className="grid gap-3 py-5 md:grid-cols-[1fr_auto]"><div><div className="flex flex-wrap items-center gap-3"><Stars value={r.rating} /><strong>{r.product}</strong>{r.is_verified && <Badge tone="good">Verified order</Badge>}</div><p className="mt-2">{r.body}</p><p className="mt-1 text-sm text-soft">{r.name}, {day(r.created_at)}</p></div><form action={moderateReview} className="flex flex-wrap items-center gap-2"><input type="hidden" name="id" value={r.id} />{status !== "approved" && <button name="to" value="approved" className="btn btn-sm btn-grape">Approve</button>}{status !== "rejected" && <button name="to" value="rejected" className="btn btn-sm btn-line">Reject</button>}{status === "rejected" && <button name="to" value="delete" className="btn btn-sm btn-line text-bad">Delete</button>}</form></li>)}</ul> : <None>{status === "pending" ? "No reviews waiting." : "Nothing here."}</None>}</Panel></>;
}
