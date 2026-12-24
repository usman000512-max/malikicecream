import Link from "next/link";
import { day } from "@/lib/format";
import { seo } from "@/lib/seo";
import { listProducts, listReviews } from "@/services/catalogue";
import { ReviewGate } from "@/components/forms/review-gate";
import { Badge, PageHead, Stars } from "@/components/ui/bits";
import { Drip } from "@/components/ui/drip";
export const metadata = seo("Customer reviews", "Read what customers say about Malik ice cream cups, tubs and cakes. Every review comes from an account and is checked before it appears.", "/reviews");
export default async function Reviews() {
  const [reviews, products] = await Promise.all([listReviews(), listProducts()]);
  return (<><PageHead title="Straight from the spoon" text="Reviews come from customers with an account. We check each one before it appears." trail={[{ name: "Reviews" }]} /><Drip from="var(--color-grape)" to="var(--color-cream)" />
    <div className="wrap grid items-start gap-10 pb-16 lg:grid-cols-[1.5fr_1fr]">
      {reviews.length ? <ul className="grid gap-5 sm:grid-cols-2">{reviews.map((r) => <li key={r.id} className="sheet flex flex-col p-7"><Stars value={r.rating} /><p className="mt-3 flex-1 text-lg">{r.body}</p><p className="mt-5 font-semibold">{r.name} {r.is_verified && <Badge tone="good">Verified order</Badge>}</p><p className="text-sm text-soft"><Link href={`/product/${r.product_slug}`} className="link">{r.product_name}</Link>, {day(r.created_at)}</p></li>)}</ul>
        : <div className="rounded-[48px] bg-[#ffecc0] p-9 md:p-12"><h2 className="h-lg">No reviews yet</h2><p className="mt-3 text-lg">We only publish real ones, so this page starts empty. Had a cup? Yours can go first.</p></div>}
      <section aria-labelledby="write" className="sheet p-7 md:p-9"><h2 id="write" className="h-md mb-5">Write a review</h2><ReviewGate products={products.map((p) => ({ id: p.id, name: p.name }))} back="/reviews" text="Sign in so we can match your review to your order." /></section>
    </div></>);
}
