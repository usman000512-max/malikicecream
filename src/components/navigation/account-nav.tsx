"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions";
const LINKS = [["Overview", "/account"], ["Orders", "/account/orders"], ["Addresses", "/account/addresses"], ["Wishlist", "/wishlist"], ["Details", "/account/settings"]];
export function AccountNav({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname(); const c = "block w-full whitespace-nowrap rounded-full px-5 py-2.5 text-left font-semibold";
  return <nav aria-label="Account" className="min-w-0"><ul className="no-bar -mx-5 flex gap-1 overflow-x-auto px-5 lg:mx-0 lg:grid lg:px-0">{LINKS.map(([n, h]) => <li key={h}><Link href={h} aria-current={path === h ? "page" : undefined} className={`${c} ${path === h ? "bg-grape text-white" : "hover:bg-lilac"}`}>{n}</Link></li>)}{isAdmin && <li><Link href="/admin" className={`${c} text-pink-ink hover:bg-blush`}>Admin</Link></li>}<li><form action={logoutAction}><button className={`${c} text-soft hover:bg-lilac`}>Sign out</button></form></li></ul></nav>;
}
