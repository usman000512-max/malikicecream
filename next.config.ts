import type { NextConfig } from "next";
import { policy } from "./src/lib/csp";

const https = Boolean(process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"));
const PRIVATE = "admin|account|checkout|cart|wishlist|order-success|login|register|forgot-password|reset-password";

const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  // The local database reads these files at run time.
  outputFileTracingIncludes: { "/**": ["./supabase/**/*.sql"] },
  experimental: { serverActions: { bodySizeLimit: "6mb" } },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [65, 75],
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200, 1600, 1920],
    imageSizes: [64, 96, 128, 160, 200, 256, 320],
    minimumCacheTTL: 2678400,
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/media/**" }]
      : [],
    localPatterns: [
      { pathname: "/products/**" }, { pathname: "/images/**" }, { pathname: "/graphics/**" },
      { pathname: "/logos/**" }, { pathname: "/media/**" },
    ],
  },
  async headers() {
    return [{
      // proxy.ts sends the stricter version on private pages
      source: `/((?!${PRIVATE}).*)`,
      headers: [{ key: "Content-Security-Policy", value: policy({ supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL, https, dev: process.env.NODE_ENV === "development" }) }],
    }, {
      source: "/:folder(products|images|graphics|logos)/:file*",
      headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
    }, {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
        ...(https ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }];
  },
};
export default nextConfig;
