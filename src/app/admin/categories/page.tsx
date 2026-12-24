import Image from "next/image";
import { requireAdmin } from "@/lib/auth";
import { allCategories, allFlavours } from "@/services/admin";
import { AdminHead, Panel, Scroll } from "@/components/admin/ui";
import { RecordEditor } from "@/components/admin/record-editor";
import { Badge } from "@/components/ui/bits";
export const metadata = { title: "Categories and flavours" };
export default async function Categories() {
  await requireAdmin("catalogue"); const [cats, flavours] = await Promise.all([allCategories(), allFlavours()]);
  const Row = ({ r, kind }: { r: (typeof cats)[number] | (typeof flavours)[number]; kind: "categories" | "flavours" }) => <tr><td className="font-semibold">{"colour" in r ? <span className="flex items-center gap-3"><span className="relative h-12 w-12 flex-none rounded-xl" style={{ background: r.colour }}>{r.image && <Image src={r.image} alt="" fill sizes="48px" className="object-contain p-1" />}</span>{r.name}</span> : r.name}</td><td className="tabular-nums">{r.products}</td><td>{r.is_active ? <Badge tone="good">Shown</Badge> : <Badge>Hidden</Badge>}</td><td className="text-right"><RecordEditor resource={kind} record={r as never} /></td></tr>;
  const Head = () => <thead><tr><th>Name</th><th>Products</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>;
  return <><AdminHead title="Categories and flavours" /><div className="grid items-start gap-6 xl:grid-cols-2"><Panel title="Categories" action={<RecordEditor resource="categories" />}><Scroll label="Categories"><table className="table"><Head /><tbody>{cats.map((r) => <Row key={r.id} r={r} kind="categories" />)}</tbody></table></Scroll></Panel><Panel title="Flavours" action={<RecordEditor resource="flavours" />}><Scroll label="Flavours"><table className="table"><Head /><tbody>{flavours.map((r) => <Row key={r.id} r={r} kind="flavours" />)}</tbody></table></Scroll></Panel></div></>;
}
