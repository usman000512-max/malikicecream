import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/api/", "/cart", "/checkout", "/order-success", "/login", "/register", "/wishlist"] }, sitemap: absolute("/sitemap.xml") }; }
