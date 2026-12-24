import Link from "next/link";
import { getSettings } from "@/services/settings";
import { ShopProvider } from "@/components/cart/shop-provider";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { QuickView } from "@/components/products/quick-view";
import { Header } from "@/components/navigation/header";
import { Footer } from "./footer";

export async function StoreShell({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const { announcement, brand } = settings;
  return (
    <ShopProvider>
      <a href="#main" className="btn btn-mango fixed left-4 top-3 z-50 -translate-y-24 focus:translate-y-0">Skip to content</a>
      {brand.preview_mode && <p className="bg-ink px-4 py-1.5 text-center text-sm text-white">Preview shop: prices, stock and stores are placeholders. Orders are not fulfilled.</p>}
      {announcement.enabled && announcement.text && (
        <p className="bg-mango px-4 text-center font-semibold text-ink"><Link href={announcement.link || "/offers"} className="inline-block py-2 underline-offset-4 hover:underline">{announcement.text}</Link></p>
      )}
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer settings={settings} />
      <CartDrawer />
      <QuickView />
    </ShopProvider>
  );
}
