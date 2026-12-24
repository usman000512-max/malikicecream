import { BlogIndex } from "@/components/ui/blog-index";
import { seo } from "@/lib/seo";
export const metadata = seo("Ice cream recipes, flavour stories and ideas", "Two-minute ice cream recipes, the stories behind Indian flavours like kesar pista, and easy dessert ideas from Malik Ice Cream.", "/blog");
export default function Blog() { return <BlogIndex />; }
