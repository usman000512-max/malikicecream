import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { seo } from "@/lib/seo";
import { AddressBook } from "@/components/forms/address-book";
import type { Address } from "../../checkout/page";
export const metadata = seo("Saved addresses", "Your addresses.", "/account/addresses", undefined, true);
export default async function Addresses() {
  const user = await requireUser("/account/addresses");
  const list = await query<Address>("select * from addresses where user_id = $1 order by is_default desc, created_at", [user.id]);
  return <><h1 className="h-xl mb-8">Saved addresses</h1><AddressBook addresses={list} name={user.full_name} phone={user.phone ?? ""} /></>;
}
