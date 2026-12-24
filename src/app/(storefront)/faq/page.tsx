import Link from "next/link";
import { Plus } from "lucide-react";
import { JsonLd, seo } from "@/lib/seo";
import { listFaqs } from "@/services/content";
import { PageHead } from "@/components/ui/bits";
import { Drip } from "@/components/ui/drip";

export const metadata = seo("Ice cream delivery, storage and allergy questions", "Answers about Malik Ice Cream products, ingredients, allergies, delivery, orders, payments, refunds and storage.", "/faq");
export default async function Faq() {
  const faqs = await listFaqs();
  const topics = [...new Set(faqs.map((f) => f.topic))];
  return (
    <>
      <JsonLd data={{ "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }} />
      <PageHead title="Questions, answered" trail={[{ name: "Questions" }]} />
      <Drip from="var(--color-grape)" to="var(--color-cream)" />
      <div className="wrap grid gap-10 pb-16 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Topics" className="lg:sticky lg:top-32 lg:self-start"><ul className="flex flex-wrap gap-2 lg:grid lg:justify-items-start">{topics.map((t) => <li key={t}><a href={`#${t.toLowerCase()}`} className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-semibold hover:bg-lilac">{t}</a></li>)}</ul></nav>
        <div className="grid gap-12">
          {topics.map((t) => <section key={t} id={t.toLowerCase()} aria-label={t} className="scroll-mt-32"><h2 className="h-md mb-2 text-pink-ink">{t}</h2>
            <div className="border-b-2 border-line">{faqs.filter((f) => f.topic === t).map((f) => <details key={f.id} className="fold border-t-2 border-line"><summary>{f.question}<Plus aria-hidden className="text-pink-ink" /></summary><p className="max-w-3xl pb-6 text-lg">{f.answer}</p></details>)}</div></section>)}
          <p className="text-lg">Something else? <Link href="/contact" className="link">Send us a message</Link>.</p>
        </div>
      </div>
    </>
  );
}
