import Image from "next/image";
import Link from "next/link";
import { Clock3, MapPin, Navigation, Phone } from "lucide-react";
import { absolute, breadcrumbs, JsonLd, seo } from "@/lib/seo";
import { listStores } from "@/services/catalogue";
import { Badge, Empty, PageHead } from "@/components/ui/bits";
import { Drip } from "@/components/ui/drip";

export const metadata = seo("Our ice cream stores: address, hours and directions", "Find a Malik Ice Cream store: address, opening hours, directions and what is available there.", "/stores");
export default async function Stores() {
  const stores = await listStores();
  const real = stores.filter((s) => !s.is_placeholder && s.address);
  return (
    <>
      <JsonLd data={{ "@graph": [breadcrumbs([["Our stores", "/stores"]]), ...real.map((s) => ({ "@type": "IceCreamShop", name: s.name, url: absolute(`/stores#${s.slug}`), image: absolute("/images/serving.webp"), parentOrganization: { "@id": absolute("/#brand") }, ...(s.phone && { telephone: s.phone }), ...(s.map_url && { hasMap: s.map_url }), address: { "@type": "PostalAddress", streetAddress: s.address, addressLocality: s.city ?? undefined, postalCode: s.pincode ?? undefined, addressCountry: "IN" } }))] }} />
      <PageHead title="Come and eat it here" text="Addresses, hours and what each counter has today." trail={[{ name: "Our stores" }]} />
      <Drip from="var(--color-grape)" to="var(--color-cream)" />
      <div className="wrap grid gap-10 pb-16">
        {!stores.length && <Empty title="Stores are on their way" text="We have not listed a store yet. You can still order online."><Link href="/shop" className="btn btn-pink">Order online</Link></Empty>}
        {stores.map((s, i) => {
          const address = [s.address, s.city, s.pincode].filter(Boolean).join(", ");
          return (
            <article key={s.id} id={s.slug} className="sheet scroll-mt-32 grid overflow-hidden rounded-[48px] lg:grid-cols-2">
              <div className="p-8 md:p-12">
                {s.is_placeholder && <Badge tone="lilac">Placeholder store</Badge>}
                <h2 className="h-lg mt-3">{s.name}</h2>
                <dl className="mt-6 grid gap-4 text-lg">
                  <Line icon={<MapPin aria-hidden />} label="Address">{address || "Address to be added"}</Line>
                  <Line icon={<Clock3 aria-hidden />} label="Opening hours">{s.hours || "Hours to be added"}</Line>
                  <Line icon={<Phone aria-hidden />} label="Phone">{s.phone ? <a className="link" href={`tel:${s.phone}`}>{s.phone}</a> : "Number to be added"}</Line>
                </dl>
                <div className="mt-7 flex flex-wrap gap-3">
                  {(s.map_url || address) && <a className="btn btn-grape" target="_blank" rel="noopener noreferrer" href={s.map_url || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${s.name}, ${address}`)}`}><Navigation size={18} aria-hidden />Get directions</a>}
                  {s.offers_pickup && <Link href="/shop" className="btn btn-line text-grape">Order for pickup</Link>}
                </div>
                <h3 className="mt-9 text-2xl">Available here</h3>
                {s.products.length ? <ul className="mt-3 flex flex-wrap gap-2">{s.products.map((p) => <li key={p.slug}><Link href={`/product/${p.slug}`} className="tag min-h-9 bg-lilac text-grape hover:underline">{p.name}</Link></li>)}</ul> : <p className="mt-2 text-soft">The list for this store has not been published yet.</p>}
              </div>
              <div className="relative min-h-80">
                {address ? <iframe title={`Map of ${s.name}`} className="absolute inset-0 h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`} />
                  : <><Image src={i % 2 ? "/images/family.webp" : "/images/serving.webp"} alt="Inside a Malik ice cream shop" fill quality={65} sizes="(min-width:1024px) 40rem, 92vw" className="object-cover" /><p className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white px-4 py-3 font-semibold">The map appears here once the address is added.</p></>}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
const Line = ({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) => <div className="flex gap-3"><dt className="mt-0.5 text-pink-ink">{icon}<span className="sr-only">{label}</span></dt><dd className="whitespace-pre-line">{children}</dd></div>;
