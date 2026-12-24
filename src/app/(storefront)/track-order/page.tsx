import { seo } from "@/lib/seo";
import { TrackForm } from "@/components/checkout/track-form";
import { PageHead } from "@/components/ui/bits";
import { Drip } from "@/components/ui/drip";
export const metadata = seo("Track an order", "Check where your Malik Ice Cream order is with your order number and phone or email.", "/track-order");
export default async function Track({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order = "" } = await searchParams;
  return <><PageHead title="Where is my ice cream?" text="Enter your order number and the phone or email you used." trail={[{ name: "Track an order" }]} /><Drip from="var(--color-grape)" to="var(--color-cream)" /><div className="wrap pb-16"><TrackForm number={order.slice(0, 20)} /></div></>;
}
