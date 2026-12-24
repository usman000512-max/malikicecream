import { refuse, reply } from "@/lib/api";
import { getProduct } from "@/services/catalogue";

/** Used by quick view. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const product = await getProduct((await params).slug);
  return product ? reply(product) : refuse("That product was not found.", 404);
}
