# Architecture

## Sitemap

| Area | Routes |
| --- | --- |
| Shop | `/`, `/shop`, `/shop/[category]`, `/flavours`, `/flavours/[slug]`, `/product/[slug]`, `/offers`, `/stores` |
| Buying | `/cart`, `/checkout`, `/order-success`, `/track-order` |
| Account | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/account`, `/account/orders`, `/account/addresses`, `/account/settings`, `/wishlist` |
| Content | `/about`, `/contact`, `/faq`, `/blog`, `/blog/[slug]`, `/blog/category/[slug]`, `/reviews`, four policy pages, 404 |
| Admin | `/admin` plus orders, products, categories, inventory, promotions, customers, reviews, content, analytics, settings |

## Folders

```
src/app/(storefront)   customer pages
src/app/admin          admin pages and their server actions
src/app/api            cart, wishlist, checkout, payments, Razorpay webhook
src/components         shared UI, grouped by area
src/services           database reads and writes, order and payment rules
src/lib                pricing, permissions, validation, auth, formatting
supabase/migrations    tables, row level security, storage bucket
supabase/seed          starter data
supabase/local         stand-in for Supabase's auth schema, local use only
```

## Data

Money is stored in whole paise. The same SQL runs on two databases: an embedded Postgres for local work, and Supabase when `DATABASE_URL` is set.

`users` from the brief is Supabase's own `auth.users` table. `profiles` holds the public details. Extra tables: `product_categories`, `store_products`, `order_events`, `webhook_events`, `faqs`, `contact_messages`, `newsletter_subscribers`, `rate_limits`, `admin_log`.

All reads and writes go through the Next.js server. Row level security covers the public Supabase API: with the browser key, visitors can read published content, customers can read their own records, and nobody can write.

## Placing an order

Everything happens in one database transaction:

1. Lock the stock rows and read prices again
2. Work out the discount, delivery fee and total on the server
3. Check the time slot and coupon limits
4. Save the order and reduce the stock

Cash orders start as `placed`. Online orders start as `pending_payment` and hold their stock for 30 minutes.

## Online payment

An order becomes paid in one function, `recordCapturedPayment`. Two routes lead to it:

- `/api/payments/verify` checks Razorpay's signature, then asks Razorpay for the payment and compares the order, status and amount.
- `/api/webhooks/razorpay` checks the webhook signature. It works even if the customer closes the browser.

If money arrives after an order was cancelled, the order shows "Refund due" in the admin. Refunds are made in the Razorpay dashboard. A full refund updates the order through the webhook.

If a webhook never arrives, "Check with Razorpay" on the order asks Razorpay directly.

## Admin roles

| Role | Access |
| --- | --- |
| Owner | Everything, including roles |
| Manager | Everything except roles |
| Order support | Overview, orders, customers |
| Content editor | Overview, content, reviews |

Every admin page and action checks the role on the server. Customers who open `/admin` get a 404.
