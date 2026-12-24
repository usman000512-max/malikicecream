# Malik Ice Cream

Online shop and admin for Malik Ice Cream. Next.js 16, React 19, TypeScript, Tailwind CSS 4, GSAP, Supabase and Razorpay.

## Run it on your computer

You need Node.js 20.18 or newer (22 LTS or later is best).

On Windows, double-click `start-preview.bat`. It installs, builds and opens the site. Or use a terminal, which also shows your code edits as you make them:

```bash
npm install
npm run dev
```

Open http://localhost:3000. The first start creates a local database in `.data/` with sample products, so you do not need any accounts to try it.

### Open the admin

1. Go to http://localhost:3000/register
2. Register with the email `owner@malik.local` and any password of 8 characters or more
3. Open http://localhost:3000/admin

`OWNER_EMAIL` in `.env.local` decides which email becomes the owner. It only works while the shop has no owner.

Password reset links are printed in the terminal while you run locally, because no email service is connected.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build`, then `npm start` | Production build |
| `npm test` | Pricing, signature and database permission tests |
| `npm run build && npm run test:e2e` | Full customer and admin journey in a browser. Run `npx playwright install chromium` once first |
| `npm run db:reset-local` | Clears the local database |
| `npm run db:push -- --seed` | Sets up the Supabase database |

## What is sample content

The admin overview lists what is left to replace. These are placeholders:

- Prices, sizes, stock, the store, the delivery zone and the time slots
- The `SAMPLE10` coupon
- The About page text and timeline, and the four blog posts
- The four policy pages, which need a professional review

Ingredients, allergens and nutrition are empty on purpose. Product pages say the information has not been published yet, and nothing is guessed.

## More

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): sitemap, folders, database, how payments work
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md): colours, type, components, motion
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): Supabase, Razorpay, hosting, launch checklist
- [docs/SPEED_AND_SEO.md](docs/SPEED_AND_SEO.md): scores, caching, search
- [docs/SECURITY.md](docs/SECURITY.md): protections and what to watch
- [docs/TESTING.md](docs/TESTING.md): what was tested and what was not
