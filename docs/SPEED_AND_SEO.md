# Speed and SEO

## Lighthouse scores

Measured in a test environment with the hosted setup (real Postgres, production build). Mobile and tablet use Lighthouse's slowed-down phone settings. Scores on your own host will differ, so run PageSpeed Insights after you deploy.

Performance score out of 100, 24 December 2026:

| Page | Mobile | Tablet | Desktop | Main content on mobile | SEO |
| --- | --- | --- | --- | --- | --- |


Best practices is 100 on all of these. Accessibility is 100 on every page after the last fix.

SEO shows 69 on pages that are kept out of search on purpose: cart, checkout, sign-in, wishlist, account and sample blog posts.

## What makes it fast

- Public pages are built ahead of time and served from cache. The cart, wishlist and sign-in state load separately from `/api/session`.
- An admin change refreshes the cached pages straight away. An order refreshes the pages of the products it contains.
- Two small font files are preloaded. The rupee sign is its own 1 KB file.
- Product cards are plain HTML. Only their buttons need JavaScript.
- Hero motion is CSS. GSAP downloads when someone first scrolls, touches or types.
- Sections below the screen are laid out only when they come close.
- Images are AVIF or WebP at the size shown.

With the local database, pages are built on each request instead. That is normal and only affects your own computer.

## What search engines get

- A unique title, description and canonical address on every public page. Products, flavours, categories and posts can override theirs in the admin
- Clean category pages such as `/shop/cakes`. Filtered and searched lists are marked "do not index"
- Structured data: organisation, site search, breadcrumbs, product, product lists, questions, articles, and stores once they have a real address
- A share picture for each product at `/og/<product>`
- `/sitemap.xml` with edit dates and images, and `/robots.txt`

Placeholder prices are left out of structured data until you untick "Price is a placeholder". Sample posts stay out of search until you untick "This is a sample post".

## After launch

1. Add the site to Google Search Console. Put the code in `GOOGLE_SITE_VERIFICATION`, redeploy, verify, and submit `/sitemap.xml`.
2. Create a Google Business Profile for each store. For an ice cream shop this matters more than anything on the page.
3. Check one product in Google's Rich Results Test.
4. Replace the sample posts with your own.
