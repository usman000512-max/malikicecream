import Link from "next/link";
import { seo } from "@/lib/seo";
import { getSettings } from "@/services/settings";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHead } from "@/components/ui/bits";
import { Drip } from "@/components/ui/drip";

export const metadata = seo("Contact us, bulk and event orders", "Ask Malik Ice Cream about an order, ingredients, allergies or a bulk order.", "/contact");
export default async function Contact() {
  const { brand } = await getSettings();
  const social = ([["Instagram", brand.instagram], ["Facebook", brand.facebook], ["YouTube", brand.youtube]] as const).filter(([, u]) => u);
  return (
    <>
      <PageHead title="Talk to us" text="About an order, an allergy, or two hundred cones for a wedding." trail={[{ name: "Contact" }]} />
      <Drip from="var(--color-grape)" to="var(--color-cream)" />
      <div className="wrap grid gap-10 pb-16 lg:grid-cols-[1.5fr_1fr]">
        <section aria-label="Contact form" className="sheet rounded-[48px] p-7 md:p-11"><ContactForm /></section>
        <div className="grid content-start gap-5">
          <section className="rounded-panel bg-mango p-8"><h2 className="h-md">Contact details</h2>
            <dl className="mt-4 grid gap-3">{([["Phone", brand.phone && <a className="font-semibold underline" href={`tel:${brand.phone}`}>{brand.phone}</a>], ["Email", brand.email && <a className="font-semibold underline" href={`mailto:${brand.email}`}>{brand.email}</a>], ["Address", brand.address]] as const).map(([k, v]) => <div key={k}><dt className="text-sm font-semibold">{k}</dt><dd className="text-lg">{v || "To be added"}</dd></div>)}</dl>
            {social.length > 0 && <ul className="mt-4 flex gap-4">{social.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{n}</a></li>)}</ul>}</section>
          <section className="rounded-panel bg-blush p-8"><h2 className="h-md">Events and business orders</h2><p className="mt-3">Weddings, offices, cafes and shops: choose “Business or bulk order” in the form. Tell us the date, the city and roughly how many people.</p></section>
          <section className="rounded-panel bg-lilac p-8"><h2 className="h-md">Quick answers</h2><p className="mb-4 mt-3">Delivery, refunds, storage and allergies are covered on the questions page.</p><Link href="/faq" className="btn btn-grape btn-sm">Read the questions</Link></section>
        </div>
      </div>
    </>
  );
}
