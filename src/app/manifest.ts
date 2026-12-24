import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Malik Ice Cream", short_name: "Malik", description: "Order ice cream cups, cones, tubs and cakes.", start_url: "/", display: "standalone", background_color: "#fff5e9", theme_color: "#321078", lang: "en-IN", categories: ["food", "shopping"],
    icons: [{ src: "/logos/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/logos/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/logos/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }] };
}
