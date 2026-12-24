"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions";
export function AdminNav({ links, name, role }: { links: { name: string; href: string }[]; name: string; role: string }) {
  const path = usePathname();
  return (
    <header className="on-dark bg-grape text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto">
      <div className="flex items-center justify-between px-5 pt-4 lg:block"><Link href="/" aria-label="Back to the shop"><Image src="/logos/malik-badge.webp" alt="Malik Ice Cream" width={640} height={536} sizes="110px" className="h-16 w-auto lg:h-24" /></Link><Link href="/" className="font-semibold underline underline-offset-4 lg:mt-3 lg:inline-block">View shop</Link></div>
      <nav aria-label="Admin" className="lg:flex-1"><ul className="no-bar flex gap-1 overflow-x-auto px-4 py-4 lg:grid lg:px-3">{links.map((l) => { const on = l.href === "/admin" ? path === l.href : path.startsWith(l.href); return <li key={l.href}><Link href={l.href} aria-current={on ? "page" : undefined} className={`block whitespace-nowrap rounded-xl px-3.5 py-2.5 font-semibold ${on ? "bg-white text-grape" : "hover:bg-white/10"}`}>{l.name}</Link></li>; })}</ul></nav>
      <div className="hidden px-6 pb-6 text-sm lg:block"><p className="break-words font-semibold">{name}</p><p className="text-white/80">{role}</p><form action={logoutAction}><button className="mt-2 min-h-9 underline underline-offset-4">Sign out</button></form></div>
    </header>
  );
}
