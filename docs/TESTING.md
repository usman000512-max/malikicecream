# Testing

## Automated

`npm test` covers:

- The 2+1 offer, coupon limits, delivery fee, tax and order status rules
- Razorpay signature checks and safe redirects
- Row level security: visitors read products only, customers read only their own orders, nobody can write

`npm run test:e2e` starts the built site on a throwaway database and checks, in Chromium:

- Search, filters, quick view, cart, 2+1 offer, coupons, checkout errors, cash order
- Tracking with a wrong and a right contact
- Registration, sign-in by email and phone, password reset, moving a guest cart into an account, addresses, wishlist
- Online payment: forged signature, wrong amount, verified payment, closed window, webhook only, repeated webhook, provider outage
- Emails to the customer and the shop, password change, closing an account, finding a missed payment, CSV export
- Attacks: script injection, reading or overwriting another customer's data, faked addresses, oversized and negative values, folder walking
- SEO: titles, descriptions, canonicals and structured data on every sitemap page, redirects, 404s
- Cancellation, returned stock, refund flag, reorder
- Admin: new product with photo, stock, order updates, reviews, coupons, content, analytics, roles
- Every page at 320, 390, 768, 1024 and 1440 px for sideways scrolling, headings, alt text, links and script errors

The same journey was run on the embedded database and on PostgreSQL 16, where public pages are cached.

`node tests/e2e/a11y.mjs` scans the running site for WCAG 2.2 AA problems with axe-core. A scan finds only part of what matters, so also try the site with a keyboard and a screen reader.

## Not tested yet

- Real Razorpay. The tests use a stand-in for its servers. Follow section 2 of DEPLOYMENT.md with test keys
- A live Supabase project: sign-in emails, image uploads to Storage and the storage migration
- Safari and Firefox, and real phones
- Real email delivery through Resend. The tests use a stand-in
- Speed on your real host. Run PageSpeed Insights after the first deploy

## Before each release

1. `npm run typecheck`
2. `npm test`
3. `npm run build && npm run test:e2e`
