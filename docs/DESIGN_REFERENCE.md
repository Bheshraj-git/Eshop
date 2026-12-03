# Design reference

Observed in Chrome on December 1, 2026. The root URL serves a JavaScript application. Route observations below came from visible links or routes declared in the public client bundle, using read-only client navigation. [Live reference](https://react-sooty-eta.vercel.app/)

## Public storefront

| Route | Content and controls observed |
| --- | --- |
| `/` | Desktop navigation, promotional hero with a circular headphones photograph, category tiles, trending product cards, offers, store benefits, testimonials, and footer. The hero links to Products and Categories. Category tiles link to `/products?category=c1` through `c4`. Product cards show category, price, optional sale pricing, and an Add to Cart control. |
| `/products` | Four sample product cards. Search by name, sorting by newest, price or rating, category selector, min/max price, and Reset Filters. |
| `/products?category=c1`–`c4` | Each homepage category tile opens the matching one-product list for Electronics, Wearables, Gaming, or Furniture. Changing the query while the catalog stayed mounted retained the first category selection in a separate check. |
| `/product/:id` | All four visible examples (`p1`–`p4`) rendered. Breadcrumb, product image, category, description, rating, stock, pricing, quantity controls, Add to Cart, and shipping, return, and warranty information. The category breadcrumb used `category=undefined`. |
| `/categories` | Linked from the header, hero, and category section. In-app navigation displayed the router's 404 error screen. Home category tiles are the observed category UI. |
| `/contact` | Email, phone, and office details alongside a form with required name, email, subject, and message. |
| `/cart`, `/wishlist` | Empty-state heading, explanatory copy, and a return link to the catalog in a fresh browser session. |
| `/checkout` | With an empty cart, displays an empty message and a return link to the catalog. |
| `/login`, `/register` | Sign-in form with email and password and a recovery link. Sign-up form with name, email, password, and confirmation. |
| `/forgot-password`, `/reset-password` | Recovery form requests email. New-password form requests password and confirmation. Both link back to login. |
| `/profile` | An unauthenticated session rendered a sample account, mock order history, invoice links, and account settings, logout, and rating controls. |
| `/invoice/:id` | An arbitrary placeholder ID rendered a sample invoice with billing details, line items, totals, and Print Invoice and Download PDF controls. The displayed sample totals did not reconcile with displayed items. |

The storefront footer contains branding, quick links, support labels, and a newsletter email field and Subscribe button. Forms, account actions, payment, and invoice download were inspected as displayed controls. See [testing results](TESTING.md) for interaction coverage and remaining checks.

## Admin screens exposed by the reference client

The published client rendered `/admin` without sign-in. Its sidebar links rendered nine screens. No admin operations were performed.

| Route | Observed UI |
| --- | --- |
| `/admin` | KPI cards, revenue and sales charts, top products, and recent mock orders. |
| `/admin/products`, `/admin/categories`, `/admin/brands` | Management screens with corresponding add buttons. |
| `/admin/orders`, `/admin/users`, `/admin/payments`, `/admin/reviews` | Management screens for each named area. |
| `/admin/coupons`, `/admin/settings` | Coupon management with an add button and store settings with a save button. |

## Visual evidence

- The 68 px navigation bar uses a dark translucent background, a purple-to-pink wordmark, subdued text links, outlined wishlist/cart icon buttons, and a filled violet Register button. The desktop hero has two columns, a large left-aligned headline and CTAs, and a circular black-headphones photo against a yellow backdrop on the right. Purple and plum glow effects sit over the dark background.
- Computed home styles use Inter for 16 px body text and Poppins for headings. The body background is `#0d0f1a`, main text is `#e8eaf6`, and the footer background is `#13162b`. The home hero heading measures 72 px at 1440 px wide and 40 px at 768 and 390 px. Section headings measure 32 px on desktop and 24 px on the narrower captures.
- At 768 × 1024, the hero stacks with copy above the image. The primary links disappear from the header while wishlist, cart, login, and register remain visible. At 390 × 844, no visible menu toggle was found, the wordmark wraps, and the hero copy, secondary CTA, and artwork clip at the right edge.
- The reference requests homepage photography from `images.unsplash.com`. The screenshots capture the observed layout. Reuse of the reference's visuals, copy, branding, and images depends on confirmed permissions.

## Reference behavior affecting acceptance

The seven primary non-root links and all sampled category and product URLs returned HTTP 404 when opened directly, even where client navigation rendered the corresponding screen. Test direct URLs and page refreshes in the implementation. Treat missing Categories content, demo account/admin data, incorrect invoice totals, and mobile clipping as defects or scope questions for the assignment.

## Day 4 homepage comparison · December 2, 2026

- Chrome reconfirmed the live homepage order at 1440 × 900, 768 × 1024, and 390 × 844: hero, categories, products, promotions, benefits, testimonials, and footer. The computed background, main text, and footer colors matched the Day 1 observations. Main navigation links were visible at the desktop width. The reference hid them at the two narrower widths.
- Eshop uses the same navy background, pale foreground, and footer colors, with a violet and pink accent palette. It follows the observed section order with an inset rectangular hero, original copy and product photos, and Home, Categories, and Featured links that stay visible across the tested widths. Category tiles and offers select a filter on the homepage until Day 5 routing is available.
- The sample bag runs in memory and resets on reload. The customer stories are labeled as illustrative. The reference's account, cart, and support routes are tracked for the frontend routing milestone.

### Product image provenance

The three new catalog images were generated from original prompts with built-in ImageGen and saved as 640 × 640 JPEGs in `public/images/`. Each used this prompt, with the corresponding subject inserted below.

> Square photorealistic ecommerce product photo of [subject]. Center the full product on a matte plum-purple studio backdrop with a broad soft violet key light, minimal stage, crisp catalog detail, generous room on all sides, no logo, no text or watermark. Original product design.

| Asset | Subject |
| --- | --- |
| [slim-smart-watch.jpg](../public/images/slim-smart-watch.jpg) | one unbranded slim graphite smartwatch with a soft plum woven band, screen with a subtle abstract violet waveform |
| [gaming-keyboard.jpg](../public/images/gaming-keyboard.jpg) | one compact charcoal mechanical gaming keyboard with restrained lavender backlighting, seen from a three-quarter angle |
| [mesh-office-chair.jpg](../public/images/mesh-office-chair.jpg) | one slate-black ergonomic mesh office chair with a slim silhouette and adjustable armrests |

## Day 5 route comparison

- Eshop routes the catalog, category directory, product details, wishlist, cart, checkout, contact, sign-in, registration, and recovery screens in React. Category links on `/categories` open `/products?category=c1` through `c4`, and the category selection follows URL and browser history changes. The homepage tiles retain their in-page filtering behavior.
- The local checkout preview uses the current sample cart. Contact and account forms preview validation without network delivery or credential storage. Profile, invoice, and admin scope remains open.
- Direct routes and refreshes passed on the local production preview. Verify the deployment host's SPA fallback after hosting is configured.

## Day 6 responsive and interaction checks

- Eshop kept all seven primary navigation links visible at each checked width, including 390 and 320 CSS pixels. The catalog, product detail, and populated cart fit at desktop, tablet, and mobile sizes. The cart places each line total beneath its item details at narrower widths.
- Quantity controls retain focus when they reach a limit. Catalog price fields preserve decimal input and associate a validation message with invalid values. See [testing results](TESTING.md) for the measured touch target and keyboard checks.
