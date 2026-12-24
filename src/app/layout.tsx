import type { Metadata, Viewport } from "next";
import "@/styles/globals.css";
import { env } from "@/lib/env";
import { body, display } from "@/lib/fonts";

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: "Malik Ice Cream | Happiness comes in scoops", template: "%s | Malik Ice Cream" },
  description: "Order strawberry, chocolate, mango and more in cups, cones, tubs and cakes from Malik Ice Cream.",
  openGraph: { siteName: "Malik Ice Cream", type: "website", locale: "en_IN", images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "Strawberry, chocolate and mango ice cream in purple Malik cups" }] },
  applicationName: "Malik Ice Cream",
  formatDetection: { telephone: false },
  ...(env.googleVerification && { verification: { google: env.googleVerification } }),
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#321078" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" className={`${display.variable} ${body.variable}`}><body>{children}</body></html>;
}
