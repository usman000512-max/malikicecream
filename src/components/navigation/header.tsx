"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { useShop } from "@/components/cart/shop-provider";

const NAV = [["Ice creams", "/shop"], ["Flavours", "/flavours"], ["Offers", "/offers"], ["Our stores", "/stores"], ["About", "/about"], ["Contact", "/contact"]] as const;
const MORE = [["Blog and recipes", "/blog"], ["Reviews", "/reviews"], ["Questions", "/faq"], ["Track an order", "/track-order"]] as const;
const Count = ({ n }: { n: number }) => n > 0 ? <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-mango px-1 text-xs font-bold text-ink">{n}</span> : null;

export function Header() {
  const path = usePathname();
  const router = useRouter();
  const { cart, wishlist, setDrawer, person: { signedIn, isAdmin } } = useShop();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const active = (href: string) => path === href || path.startsWith(`${href}/`) || (href === "/shop" && path.startsWith("/product"));
  return (
    <header className="on-dark sticky top-0 z-40 bg-grape text-white">
      <div className="wrap flex h-[4.5rem] items-center gap-2 lg:h-20">
        <button type="button" className="icon-btn -ml-2 lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu"><Menu aria-hidden /></button>
        <Link href="/" prefetch={false} aria-label="Malik Ice Cream, home" className="relative z-10 -mb-8 mr-auto flex-none transition-transform hover:-rotate-3 lg:-mb-12 lg:mr-8">
          <Image src="/logos/malik-badge.webp" alt="" width={640} height={536} loading="eager" sizes="(min-width:1024px) 146px, 104px" quality={65} className="h-[5.4rem] w-auto lg:h-[7.6rem]" />
        </Link>
        <nav aria-label="Main" className="mr-auto hidden lg:block">
          <ul className="flex">
            {NAV.map(([name, href]) => (
              <li key={href}><Link href={href} aria-current={active(href) ? "page" : undefined} className={`block rounded-full px-3.5 py-2.5 font-display text-lg font-semibold leading-none transition-colors xl:px-4 ${active(href) ? "bg-white/15" : "hover:bg-white/10"}`}>{name}</Link></li>
            ))}
          </ul>
        </nav>
        <button type="button" className="icon-btn" onClick={() => setSearch(true)} aria-label="Search"><Search size={21} aria-hidden /></button>
        <Link href={signedIn ? "/account" : "/login"} className="icon-btn hidden sm:grid" aria-label={signedIn ? "My account" : "Sign in"}><User size={21} aria-hidden /></Link>
        <Link href="/wishlist" className="icon-btn relative hidden sm:grid" aria-label={`Wishlist, ${wishlist.length} saved`}><Heart size={21} aria-hidden /><Count n={wishlist.length} /></Link>
        <button type="button" className="icon-btn relative" onClick={() => setDrawer(true)} aria-label={`Cart, ${cart.count} items`}><ShoppingBag size={21} aria-hidden /><Count n={cart.count} /></button>
        <Link href="/shop" className="btn btn-mango btn-sm ml-1 hidden md:inline-flex">Order now</Link>
      </div>

      <Dialog open={menu} onClose={() => setMenu(false)} title="Menu" kind="drawer drawer-left">
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-6 pb-8 text-ink">
          <ul>{[["Home", "/"], ...NAV].map(([name, href]) => <li key={href}><Link href={href} onClick={() => setMenu(false)} aria-current={path === href ? "page" : undefined} className="block py-2 font-display text-3xl font-extrabold text-grape aria-[current]:text-pink-ink">{name}</Link></li>)}</ul>
          <ul className="mt-5 grid grid-cols-2 gap-x-4 border-t-2 border-dashed border-line pt-4">
            {[...MORE, [signedIn ? "My account" : "Sign in", signedIn ? "/account" : "/login"], ["Wishlist", "/wishlist"], ...(isAdmin ? [["Admin", "/admin"]] : [])].map(([name, href]) => <li key={href}><Link href={href} onClick={() => setMenu(false)} className="flex min-h-11 items-center font-semibold">{name}</Link></li>)}
          </ul>
        </nav>
      </Dialog>
      <Dialog open={search} onClose={() => setSearch(false)} title="Search" className="!h-auto !max-w-xl">
        <form role="search" className="flex gap-2 px-6 pb-7 text-ink" onSubmit={(e) => { e.preventDefault(); const q = String(new FormData(e.currentTarget).get("q") ?? "").trim(); setSearch(false); router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop"); }}>
          <input autoFocus name="q" type="search" className="input" aria-label="Search ice creams" placeholder="Try mango or cake" />
          <button className="btn btn-grape btn-sm">Search</button>
        </form>
      </Dialog>
    </header>
  );
}
