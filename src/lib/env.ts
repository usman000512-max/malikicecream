import "server-only";

const read = (name: string) => process.env[name]?.trim() || undefined;

export const env = {
  siteUrl: (read("NEXT_PUBLIC_SITE_URL") ?? "http://localhost:3000").replace(/\/$/, ""),
  ownerEmail: read("OWNER_EMAIL")?.toLowerCase(),
  databaseUrl: read("DATABASE_URL"),
  supabaseUrl: read("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseKey: read("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
  supabaseSecret: read("SUPABASE_SECRET_KEY"),
  razorpayKeyId: read("RAZORPAY_KEY_ID"),
  razorpaySecret: read("RAZORPAY_KEY_SECRET"),
  razorpayWebhookSecret: read("RAZORPAY_WEBHOOK_SECRET"),
  resendKey: read("RESEND_API_KEY"),
  resendApi: read("RESEND_API_URL") ?? "https://api.resend.com",
  emailFrom: read("EMAIL_FROM"),
  shopEmail: read("SHOP_EMAIL"),
  googleVerification: read("GOOGLE_SITE_VERIFICATION"),
  razorpayApi: read("RAZORPAY_API_URL") ?? "https://api.razorpay.com",
};

export const usesSupabase = Boolean(env.supabaseUrl && env.supabaseKey);
export const razorpayReady = Boolean(env.razorpayKeyId && env.razorpaySecret);
export const secureCookies = env.siteUrl.startsWith("https://");

/** Half-configured or hosted-without-a-database setups fail loudly instead of losing orders. */
export function assertConfig() {
  // ALLOW_LOCAL_AUTH is for automated tests on a plain Postgres. Leave it unset on a live site.
  if (Boolean(env.databaseUrl) !== usesSupabase && !(env.databaseUrl && read("ALLOW_LOCAL_AUTH")))
    throw new Error("Set the Supabase keys and DATABASE_URL together. One is missing. See docs/DEPLOYMENT.md.");
  if (!env.databaseUrl && (process.env.VERCEL || process.env.NETLIFY))
    throw new Error("The local database only works on your own computer. Set DATABASE_URL and the Supabase keys. See docs/DEPLOYMENT.md.");
}
