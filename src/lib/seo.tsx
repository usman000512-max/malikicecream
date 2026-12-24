import type { Metadata } from "next";
import { env } from "./env";

/** Cuts at a word so search results never end mid-word. */
export const clip = (text: string, max = 158) => { const t = text.replace(/\s+/g, " ").trim(); return t.length <= max ? t : t.slice(0, max - 1).replace(/[\s,.;:]+\S*$/, "") + "…"; };
export const seo = (title: string, about: string, path: string, image?: string, noindex = false): Metadata => { const description = clip(about); return {
  title, description, alternates: { canonical: path },
  openGraph: { title, description, url: path, siteName: "Malik Ice Cream", locale: "en_IN", type: "website", images: [{ url: image ?? "/images/og.jpg", width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description },
  ...(noindex && { robots: { index: false, follow: false } }),
}; };
export const absolute = (path: string) => (path.startsWith("http") ? path : env.siteUrl + path);
/** JSON-LD. "<" is escaped so stored text can never close the script tag. */
export const JsonLd = ({ data }: { data: object }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />
);
export const breadcrumbs = (trail: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"], ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: absolute(path) })),
});
