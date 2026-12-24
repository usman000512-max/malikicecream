# Security

## In place

| Risk | What the site does |
| --- | --- |
| Forged payments | An order is paid only after the server checks Razorpay's signature, order, amount and status |
| Changed prices | Prices, discounts and fees are worked out again on the server inside the order transaction |
| Script injection | Content Security Policy on every page, with one-time script codes on sign-in, account, checkout and admin pages. Text from customers is always shown as text |
| SQL injection | Every value is a query parameter. Table and column names come from fixed lists |
| Reading other people's data | Every account and admin request checks the owner or role on the server. Row level security covers the Supabase API |
| Password guessing | Limits per address and per account. scrypt hashes locally, Supabase Auth when hosted |
| Account takeover | Changing a password or closing an account asks for the current password and signs out other devices |
| Requests from other sites | Origin checks on every API route, `SameSite` cookies, and Next.js checks on server actions |
| Bad redirects | Sign-in only returns to addresses inside the site |
| Uploads | File bytes are checked, then the image is decoded and saved again as WebP. Hidden data such as GPS is removed |
| Spreadsheet formulas | Exported cells that start with `=`, `+`, `-` or `@` are made harmless |
| Clickjacking, sniffing, downgrade | `frame-ancestors 'none'`, `nosniff`, and HSTS when the site address is https |

Admin changes are logged. Owners see the latest 30 under Settings.

## Things to know

- Public pages are cached and shared, so their policy has to allow inline scripts. Pages with passwords, payments or admin tools do not.
- Rate limits use the visitor address your host reports. They are set up for Vercel and for one reverse proxy. Behind two or more proxies, check `src/lib/rate-limit.ts`.
- Turn on leaked password protection in Supabase (Authentication, Providers, Email).
- Run `npm audit` monthly and update Next.js when it reports something.
- This was a review with automated tests, not a paid penetration test. Consider one before taking large order volumes.

If a key leaks, replace it at the provider first, then update the host's environment variables and redeploy.
