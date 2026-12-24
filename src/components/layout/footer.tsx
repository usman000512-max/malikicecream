import Image from "next/image";
import Link from "next/link";
import type { Settings } from "@/services/settings";
import { Drip } from "@/components/ui/drip";
import { Pop } from "@/components/animations/motion";
import { NewsletterForm } from "@/components/forms/newsletter-form";

const COLUMNS: [string, [string, string][]][] = [
  ["Shop", [["All ice creams", "/shop"], ["Flavours", "/flavours"], ["Offers and combos", "/offers"], ["Our stores", "/stores"]]],
  ["Help", [["Track an order", "/track-order"], ["Questions", "/faq"], ["Contact", "/contact"], ["My account", "/account"]]],
  ["Malik", [["About us", "/about"], ["Blog and recipes", "/blog"], ["Reviews", "/reviews"]]],
  ["Policies", [["Privacy", "/privacy-policy"], ["Terms", "/terms-and-conditions"], ["Delivery", "/shipping-policy"], ["Refunds", "/refund-policy"]]],
];
export function Footer({ settings: { brand } }: { settings: Settings }) {
  const social = ([["Instagram", brand.instagram], ["Facebook", brand.facebook], ["YouTube", brand.youtube]] as const).filter(([, url]) => url);
  return (
    <footer className="later on-dark bg-grape text-white">
      <Drip from="var(--color-cream)" flip />
      <div className="wrap grid gap-12 pb-12 pt-8 lg:grid-cols-[1.1fr_2fr]">
        <div>
          <Pop><Image src="/logos/malik-badge.webp" alt="Malik Ice Cream" width={640} height={536} sizes="(min-width:1024px) 250px, 192px" quality={65} className="h-40 w-auto lg:h-52" /></Pop>
          <p className="mt-5 max-w-xs text-lg text-white/90">{brand.tagline}.</p>
          {(brand.phone || brand.email) && <p className="mt-3 grid gap-1">{brand.phone && <a href={`tel:${brand.phone}`} className="hover:underline">{brand.phone}</a>}{brand.email && <a href={`mailto:${brand.email}`} className="hover:underline">{brand.email}</a>}</p>}
          {social.length > 0 && <ul className="mt-3 flex gap-4">{social.map(([name, url]) => <li key={name}><a href={url} rel="noopener noreferrer" target="_blank" className="font-semibold underline decoration-pink decoration-2 underline-offset-4">{name}</a></li>)}</ul>}
        </div>
        <div className="grid content-start gap-10">
          <div className="grid gap-4 rounded-panel bg-violet/45 p-6 sm:p-8 md:grid-cols-2 md:items-center">
            <div><h2 className="h-md">New flavours, first</h2><p className="mt-1.5 text-white/90">An email when something new lands in the freezer. Nothing else.</p></div>
            <NewsletterForm />
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {COLUMNS.map(([title, links]) => (
              <div key={title}><h3 className="text-xl text-mango">{title}</h3>
                <ul className="mt-2">{links.map(([name, href]) => <li key={href}><Link href={href} prefetch={false} className="inline-block py-1.5 text-white/90 hover:text-white hover:underline">{name}</Link></li>)}</ul></div>
            ))}
          </nav>
        </div>
      </div>
      <p className="wrap border-t border-white/20 py-5 text-sm text-white/80">© {new Date().getFullYear()} {brand.name}</p>
    </footer>
  );
}
