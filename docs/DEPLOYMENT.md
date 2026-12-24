# Deployment

## 1. Supabase

1. Create a project at supabase.com. Mumbai is the closest region for customers in India.
2. Copy the values from the dashboard into `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY` (server only, never share it)
   - `DATABASE_URL`: the transaction pooler connection string
3. Set `OWNER_EMAIL` to your own email.
4. Run `npm run db:push -- --seed`. Leave out `--seed` for an empty shop.
5. In Authentication, keep email confirmation switched on. It is what stops someone else from registering with your owner email.
6. Add `https://your-domain/auth/callback` to the allowed redirect URLs and set the site URL.
7. Connect an SMTP service for confirmation and reset emails. Supabase's built-in sender is for testing only.

## 2. Razorpay

1. Start in test mode. Create API keys and set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
2. Turn on automatic capture for payments.
3. Add a webhook for `https://your-domain/api/webhooks/razorpay` with the events `payment.captured`, `payment.failed` and `refund.processed`. Put its secret in `RAZORPAY_WEBHOOK_SECRET`.
4. Pay with a test card, then with test UPI. Check that the order shows Paid in the admin.
5. Refund it from the Razorpay dashboard and check that the order shows Refunded.
6. Switch to live keys after Razorpay approves your account.

## 3. Emails

Optional, and worth doing. Without it the shop works but sends no order emails.

1. Create an account at resend.com and verify your domain.
2. Set `RESEND_API_KEY`, `EMAIL_FROM` and `SHOP_EMAIL`.

Customers then get a confirmation and an update when the order is ready, on its way, delivered or cancelled. You get new orders, low stock warnings, refunds due and contact messages.

## 4. Hosting

Any Node.js host works.

### Netlify

1. Import the GitHub repository in Netlify.
2. Keep the build command and publish directory from `netlify.toml`.
3. Add every variable from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to the Netlify address with `https://`.
4. Run `npm run db:push` before the first deploy. The build reads the database to prepare the pages.
5. Deploy and open the Netlify site root.

The repository uses Netlify's built-in Next.js runtime, so no separate adapter package or plugin is required.

### Vercel

1. Push the project to a private Git repository and import it.
2. Add every variable from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to your real address with `https://`.
3. Run `npm run db:push` before each deploy. The build reads the database to prepare the pages.
4. Deploy, then register with your owner email and open `/admin`.

The site refuses to start on Vercel or Netlify without a database, so orders cannot be lost to the local one.

## 5. Launch checklist

The admin overview tracks most of these.

- [ ] Real prices, sizes and stock. Untick "Price is a placeholder" on each product
- [ ] Ingredients and allergens for every product
- [ ] Your store address, hours and phone number
- [ ] Delivery zones with your PIN codes and fees
- [ ] GST rate, checked with your accountant
- [ ] Policy pages reviewed by a professional
- [ ] FSSAI licence number and legal business name shown where the law asks for them
- [ ] About page and blog posts in your own words
- [ ] `SAMPLE10` removed and the 2+1 offer confirmed
- [ ] Photo rights confirmed. The cookies photo shows a branded biscuit, so replace it or get permission
- [ ] One real online order, one cash order, one cancellation and one refund
- [ ] Order emails arriving, and not in spam
- [ ] Site added to Google Search Console
- [ ] Preview notice switched off in Settings
- [ ] Database backups switched on in Supabase
