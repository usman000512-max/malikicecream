/**
 * Content Security Policy. Public pages are cached and shared, so they cannot carry a one-time
 * nonce. Pages that handle money, passwords or admin work are rendered per visit and do.
 */
export function policy({ nonce, supabaseUrl, https, dev }: { nonce?: string; supabaseUrl?: string; https?: boolean; dev?: boolean }) {
  const media = supabaseUrl ? ` ${new URL(supabaseUrl).origin}` : "";
  const script = nonce ? `'self' 'nonce-${nonce}' 'strict-dynamic'` : "'self' 'unsafe-inline' https://checkout.razorpay.com";
  return [
    "default-src 'self'",
    `script-src ${script}${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob:${media} https://*.razorpay.com`,
    "font-src 'self'",
    `connect-src 'self' https://*.razorpay.com${dev ? " ws:" : ""}`,
    "frame-src https://api.razorpay.com https://checkout.razorpay.com https://www.google.com",
    "object-src 'none'", "base-uri 'self'", "form-action 'self' https://api.razorpay.com", "frame-ancestors 'none'",
    ...(https ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}
