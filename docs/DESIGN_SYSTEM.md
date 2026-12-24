# Design system

Tokens live in `src/styles/globals.css`.

## Colour

| Name | Value | Use |
| --- | --- | --- |
| grape | `#321078` | Header, hero, footer, main buttons |
| violet | `#6840D9` | Second colour, focus rings, charts |
| pink | `#F45B9A` | Promotions. Pair with dark text |
| mango | `#FFC94A` | Order and checkout buttons. Pair with dark text |
| cream | `#FFF5E9` | Page background |
| choc | `#75452F` | Chocolate accents |
| ink | `#24133F` | Text |
| pink-ink | `#B0185A` | Small pink text on light backgrounds, where `#F45B9A` is too pale to read |

Each flavour also has its own background and text colour, set in the admin.

## Type

Headings use Baloo 2 at 800. Body text uses DM Sans. Both ship with the site, so no request goes to Google.

## The drip

`Drip` and `DripOver` draw the melting edge between sections. It comes from the packaging. Use it when the background colour changes, once per change.

## Components

| Group | Files |
| --- | --- |
| Buttons, inputs, tags, accordion, dialogs, tables | classes in `globals.css` |
| Badge, price, stars, breadcrumbs, pagination, empty state, page head | `components/ui/bits.tsx` |
| Dialog and drawers | `components/ui/dialog.tsx` |
| Forms with errors | `components/forms/form.tsx` |
| Product card, quick view, gallery, filters | `components/products` |
| Cart drawer, cart rows, totals, coupon | `components/cart` |
| Charts | `components/admin/bar-chart.tsx` |

## Motion

The hero and the product gallery use CSS animation, which starts with the first paint. GSAP with ScrollTrigger runs the staggered cards, the parallax and a few single entrances. All of it stops for visitors who ask for reduced motion, and content is visible without JavaScript animation.

## Images

Product pictures are transparent WebP files that sit on the flavour colour. Upload new ones the same way, at about 1000 px on the longest side.
