import { notFound } from "next/navigation";
import { POLICY_PAGES, type PolicySlug } from "@/lib/default-pages";
import { isHosted } from "@/lib/db";
import { seo } from "@/lib/seo";
import { getSettings } from "@/services/settings";
import { PageHead } from "@/components/ui/bits";
import { Drip } from "@/components/ui/drip";
import { Markdown } from "@/components/ui/markdown";
export const generateStaticParams = () => (isHosted ? Object.keys(POLICY_PAGES).map((policy) => ({ policy })) : []);
type Props = { params: Promise<{ policy: string }> };
const ABOUT: Record<PolicySlug, string> = {
  "privacy-policy": "What Malik Ice Cream stores about you when you order or make an account, why we keep it, who sees it and how to have it removed.",
  "terms-and-conditions": "The terms for ordering from Malik Ice Cream: prices, offers, accounts, reviews and when an order is confirmed.",
  "shipping-policy": "Where Malik Ice Cream delivers, how delivery slots and store pickup work, and what to do if your order arrives melted.",
  "refund-policy": "How to cancel a Malik Ice Cream order, what to do if something is wrong with it, and how refunds are paid.",
};
const find = async (params: Props["params"]) => { const { policy } = await params; return Object.hasOwn(POLICY_PAGES, policy) ? { slug: policy as PolicySlug, ...POLICY_PAGES[policy as PolicySlug] } : null; };
export async function generateMetadata({ params }: Props) { const p = await find(params); return p ? seo(p.title, ABOUT[p.slug], `/${p.slug}`) : {}; }
export default async function Policy({ params }: Props) {
  const p = await find(params); if (!p) notFound();
  const { pages } = await getSettings(); const custom = pages[p.slug];
  return <><PageHead title={p.title} trail={[{ name: p.title }]} /><Drip from="var(--color-grape)" to="var(--color-cream)" /><div className="wrap max-w-3xl pb-16">{!custom && <p className="mb-6 rounded-field bg-lilac px-5 py-3 font-semibold text-grape">Draft. The shop owner needs to review this with a professional before launch.</p>}<Markdown text={custom || p.body} /></div></>;
}
