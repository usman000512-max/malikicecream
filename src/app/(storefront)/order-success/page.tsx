import Image from "next/image";
import Link from "next/link";
import { inr, paymentLabel, day } from "@/lib/format";
import { seo } from "@/lib/seo";
import { getOrderByToken } from "@/services/orders";
import { OrderLines } from "@/components/checkout/order-parts";
import { PayAgain, WaitForPayment } from "@/components/checkout/pay-again";
import { Empty } from "@/components/ui/bits";

export const metadata = { ...seo("Your order", "Order confirmation", "/order-success", undefined, true), referrer: "no-referrer" as const };
const RESULT: Record<string, string> = {
  closed: "You closed the payment window. Nothing was charged.",
  unverified: "We could not verify that payment. If money left your account, contact us with your order number before paying again.",
  unavailable: "The payment window could not load. Check your connection and try again.",
};
export default async function OrderSuccess({ searchParams }: { searchParams: Promise<{ order?: string; key?: string; result?: string }> }) {
  const { order: number = "", key = "", result = "" } = await searchParams;
  const o = await getOrderByToken(number, key);
  if (!o) return <div className="wrap pt-10"><Empty page title="We cannot open that order" text="The link may be incomplete. You can look the order up with its number and your phone or email."><Link href="/track-order" className="btn btn-pink">Track an order</Link></Empty></div>;
  const waiting = o.status === "pending_payment", cancelled = o.status === "cancelled";
  const processing = waiting && result === "processing";
  return (
    <div className="wrap max-w-4xl pb-20 pt-16 lg:pt-20">
      <div className={`relative overflow-hidden rounded-[48px] p-8 md:p-12 ${waiting ? "bg-mango" : cancelled ? "bg-lilac" : "bg-pink"}`}>
        {!waiting && !cancelled && <Image src="/graphics/stars.webp" alt="" width={1291} height={682} sizes="300px" className="absolute -right-6 top-4 w-44 md:w-72" />}
        <h1 className="h-xl relative max-w-xl">{processing ? "Checking your payment" : waiting ? "One step left: payment" : cancelled ? "This order was cancelled" : `Thank you, ${o.name.split(" ")[0]}!`}</h1>
        <p className="relative mt-4 max-w-lg text-lg">{processing ? "Your bank has told us a payment is on the way. This page updates by itself." : waiting ? RESULT[result] ?? "Your order is saved for 30 minutes while you pay." : cancelled ? "Nothing more will be sent." : "Your order is in. We will start scooping."}</p>
        <dl className="relative mt-7 flex flex-wrap gap-x-10 gap-y-4">
          <div><dt className="text-sm font-semibold">Order number</dt><dd className="font-display text-2xl font-extrabold">{o.number}</dd></div>
          <div><dt className="text-sm font-semibold">Payment</dt><dd className="font-display text-2xl font-extrabold">{paymentLabel(o.payment_status, o.fulfilment)}</dd></div>
          {o.slot_date && <div><dt className="text-sm font-semibold">{o.fulfilment === "pickup" ? "Pickup" : "Arriving"}</dt><dd className="font-display text-2xl font-extrabold">{day(o.slot_date)}, {o.slot_label}</dd></div>}
        </dl>
        {waiting && <div className="relative mt-7">{processing ? <WaitForPayment /> : <PayAgain order={o.number} token={o.access_token} total={inr(o.total)} />}</div>}
      </div>
      <section aria-labelledby="summary" className="sheet mt-6 p-7 md:p-10"><h2 id="summary" className="h-md mb-4">What you ordered</h2><OrderLines order={o} />
        <p className="mt-5 text-soft">{o.fulfilment === "pickup" ? <>Pick up from {o.store_name}.</> : o.address && <>Delivering to {[o.address.line1, o.address.line2, o.address.city, o.address.state, o.address.pincode].filter(Boolean).join(", ")}.</>}</p></section>
      <div className="mt-8 flex flex-wrap gap-3"><Link href={`/track-order?order=${o.number}`} className="btn btn-grape">Track order</Link><Link href="/shop" className="btn btn-line text-grape">Continue shopping</Link></div>
    </div>
  );
}
