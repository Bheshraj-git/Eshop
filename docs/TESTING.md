# Testing

## Day 1 results for December 1, 2026

| Check | Procedure | Actual result |
| --- | --- | --- |
| Local workspace | List workspace contents, run `git status --short --branch`, `git remote -v`, and `git log -5 --oneline`. | Started empty. Git reported that the folder is outside a repository, so it has no local branch, remote, or history. |
| Local toolchain | Run the Node.js, npm, and Git version commands. | Node.js `v24.14.1`, npm `11.11.0`, and Git `2.52.0.windows.1`. |
| Designated remote | Inspect the GitHub repository page and run `git ls-remote --symref` for the designated HTTPS URL. | GitHub displayed an empty repository. The read-only Git query exited successfully and returned no published refs. |
| Reference availability | Fetch the root and open it in Chrome with JavaScript enabled. | HTTP 200 and rendered E-Shop storefront. Initial sandboxed fetches ran into DNS restrictions. The approved network checks succeeded. |
| Client routes and direct URLs | Follow storefront links in Chrome, inspect public client route declarations, and open the seven primary non-root URLs and eight sample product/category URLs directly. | The successful client-rendered states are listed in [design reference](DESIGN_REFERENCE.md). In-app Categories rendered a router 404. All 15 tested direct URLs returned HTTP 404. A browser favicon request also returned 404 during the direct URL checks. |
| Catalog and product controls | Start from home for each category tile, enter an unmatched name, reset filters, then increment and decrement the first product's quantity. | All four tiles returned their matching product. Search showed the empty state and reset cleared the input. Quantity changed from 1 to 2 and back to 1. Changing the category query while the catalog stayed mounted retained the earlier category. |
| Responsive homepage | Capture and inspect the homepage in Chrome at 1440 × 900, 768 × 1024, and 390 × 844. | Desktop is two-column and tablet stacks the hero. The mobile crop clips content. Primary navigation links are hidden at tablet and mobile widths. No visible mobile menu button was found. |
| Browser errors | Observe Chrome runtime exceptions and HTTP failures during sampled navigation. | No uncaught exceptions or HTTP failures were reported in the client-navigation runs. The Categories screen still rendered the router's 404 UI. This was a sampled check of runtime exceptions and HTTP statuses. |
| Documentation | Compare the final inventory with the requested files and check local Markdown links and the schedule. | All seven documents, 11 local links, and 17 sequential development days plus December 18 contingency passed. |

Reference form submissions, authentication, persistent writes, checkout with items, invoice generation, and admin operations were outside the read-only discovery checks.

## Day 1 homepage follow-up

| Check | Actual result |
| --- | --- |
| `npm run build` | Passed with Vite 8.4.0. |
| Chrome at 1440 × 900, 768 × 1024, 390 × 844, and 320 × 700 | Each viewport loaded the hero image and four product cards with no horizontal overflow. Desktop and 390 px screenshots were visually reviewed. |
| Homepage controls and browser log | The primary link jumped to Featured. All four category filters displayed their matching product. All restored four products. Arrow-key navigation changed the selected category. The final run reported no browser errors. |

Lint and a permanent automated suite have yet to be configured. The homepage uses sample data, so API, database, and production hosting checks remain pending.

## Day 1 publication checks · December 2, 2026

| Check | Actual result |
| --- | --- |
| `npm run build` | Passed with Vite 8.4.0. |
| Publication file inventory | The publication commit contains the eight reviewed storefront source, asset, and configuration files. |
| Personal GitHub repository | `git ls-remote` verified `main` at `cc86b13e27d0d10489a0a51a5444430770db4d08` after the push. |
| Assigned GitHub repository | Push blocked with HTTP 403. GitHub denied write access to `Bheshraj-git`. |

## Day 2 results · December 2, 2026

| Check | Actual result |
| --- | --- |
| `npm ci` and `npm run build` | Both passed with Node.js 24.14.1, npm 11.11.0, and Vite 8.4.0. npm reported zero vulnerabilities during installation. |
| Vite local startup | The home document, favicon, and hero image returned HTTP 200 on the local development server. |
| Chrome browser smoke check | At 1440 × 900, 768 × 1024, and 390 × 844, the homepage rendered four product cards and the hero image without horizontal overflow. All four category filters, the All reset, Arrow Right navigation, and the Featured link passed. No application console errors, uncaught exceptions, or HTTP errors were observed. |
| Environment template | Git ignored `server/.env` and `server/.env.local` and allowed `server/.env.example`. The template contains empty values. |
| `git diff --check` | Passed. |
| Personal GitHub publication | The commit diff contained only `src/main.jsx`, `src/pages/HomePage.jsx`, and `src/data/sampleCatalog.js`. `git ls-remote` verified `main` at `7d411f15193e8327845657cb64480db0dd492719`. |
| Assigned GitHub publication | GitHub returned HTTP 403 for `Bheshraj-git`. `git ls-remote` confirmed that `main` was still absent after the attempt. |

Lint and a permanent automated suite remain unconfigured. Express startup, API health, MongoDB persistence, and production deployment checks remain scheduled for later milestones.

## Day 3 results · December 2, 2026

| Check | Actual result |
| --- | --- |
| `npm run build` | Passed with Vite 8.4.0. |
| Shared layout in Chrome | At 1440 × 900, 768 × 1024, 390 × 844, and 320 × 700, the header, main region, and footer aligned, both nav links were visible, and header and footer links were at least 44 CSS pixels tall. No horizontal overflow was detected. Visually reviewed the first three viewport captures. |
| Keyboard navigation | Tab revealed the skip link with a visible focus outline. Enter moved focus to main, and the next Tab reached the hero CTA. The Home and Featured links resolved to their anchors. Enter on Back to top returned to the top. |
| Homepage regression | The homepage, hero image, and favicon returned HTTP 200. All four product filters, the reset, and arrow-key category selection passed. No console errors, uncaught exceptions, or app HTTP errors were observed. |

Browser checks used Chrome. Cross-browser coverage, lint, and a permanent automated suite remain pending.

## Day 4 results · December 2, 2026

| Check | Actual result |
| --- | --- |
| Live reference in Chrome | Reconfirmed the palette and section order at 1440 × 900, 768 × 1024, and 390 × 844. The reference hid the primary header links at tablet and mobile widths. |
| Local homepage in Chrome | At those three viewports and 320 × 700, navigation stayed visible, the dark palette rendered, and the document had no horizontal overflow. The hero was two columns on desktop and stacked at tablet and mobile sizes. Visually reviewed the desktop, tablet, and 390 px viewport captures. |
| Assets and interactions | The four product images loaded and the favicon returned HTTP 200. Category tiles, the offer link, radio filters, reset, skip link, and footer link passed. Keyboard activation added two units to the sample bag, displayed the quantity, and removed the line with focus returned to the bag summary. No application console errors, uncaught exceptions, or app HTTP errors were observed. |
| `npm run build` and Git whitespace checks | Passed. |
| Personal GitHub publication | The commit diff contained five frontend source files and three product photos. `git ls-remote` verified personal `main` at `ea977a3d255b242e3f6004b53f9c3dcaa203ee7e`. |

The sample bag is local to the page. Routed pages, persistent carts, checkout, and backend integration were outside this session's browser checks.

## Day 5 results · December 2, 2026

| Check | Actual result |
| --- | --- |
| `npm ci`, `npm run build`, and Git whitespace checks | Passed. Vite emitted a bundling warning about React Router's `use client` directive. |
| Direct URLs and hard refreshes | All 18 route cases passed on the local production preview, including the four product details, a category query, unknown product, and unknown route. Vite served the SPA document and React rendered the expected view. |
| Catalog and navigation | The skip link and route focus passed. The category directory, browser Back behavior, search empty state, filter reset, sorting, price bounds, and invalid price state passed. The homepage still supports in-page category filtering. |
| Cart, wishlist, and checkout | Added and saved an item from product details, refreshed the cart and wishlist, changed quantity, verified the price and checkout subtotal, and removed the saved item and cart line. Empty states passed. |
| Forms | Required fields blocked an empty registration, and a password mismatch moved focus to confirmation. Contact, sign-in, registration, recovery request, and password reset previews passed. No form network requests or password persistence were observed. |
| Responsive Chrome check | Catalog, product details, populated cart, checkout, and registration fit at 1440 × 900, 768 × 1024, 390 × 844, and 320 × 700. Visually reviewed desktop catalog, tablet product detail, and mobile cart captures. No app console or HTTP errors were observed. |
| Personal GitHub publication | The commit diff contained the 13 reviewed frontend and dependency files. `git ls-remote` verified personal `main` at `a0fa196a27c56cbb8e9a9878d3dc3ee5e2b63758`. |

Production hosting and its SPA fallback, cross-browser behavior, permanent automated tests, and actual checkout, account, contact, and backend operations remain pending.

## Day 6 results · December 3, 2026

| Check | Actual result |
| --- | --- |
| `npm run build` | Passed with Vite 8.4.0. The React Router `use client` bundling warning from Day 5 remains. |
| Responsive Chrome production preview | All 18 route cases fit without horizontal overflow at 1440 × 900, 768 × 1024, 720 × 900, 390 × 844, and 320 × 700. All seven primary links were available. Measured visible controls met the 44 CSS pixel target in each dimension, with the offscreen skip link checked separately by keyboard. Reviewed the desktop catalog, tablet product detail, and mobile cart captures. |
| Keyboard navigation | Tab revealed the skip link with a visible outline. Enter on the skip link and featured CTA moved focus to their targets. Arrow Right changed the featured category. Back to top focused the header and the next Tab reached the wordmark. Route navigation focused main. |
| Catalog and forms | Empty search and filter reset passed. The catalog retained a partially typed decimal and a completed two-decimal price in the URL. It marked an over-precision price invalid and associated the feedback with the affected fields. A category direct URL returned one product. Registration focused the mismatched confirmation, then cleared password fields after a valid preview. |
| Cart, wishlist, and checkout | Cart and wishlist state persisted across direct navigations. Quantity controls retained keyboard focus at 1 and 99, and repeated activation preserved both bounds. The product detail add button respected a full cart. Checkout displayed the cart quantity. Removing the last cart or wishlist item focused the page heading and exposed its empty state. Empty checkout passed. |
| Browser console and responses | The final run reported no application console errors, uncaught exceptions, or HTTP errors from the preview. |
| Whitespace | `git diff --check` passed. A direct trailing-whitespace scan also passed for all nine Day 6 files, including files that are still untracked on local `main`. |
| Designated GitHub remote | Confirmed that `origin` points to `cloudswebnepal8/react-sooty`. The read-only `git ls-remote --symref origin` query succeeded and returned no published refs. |

The browser checks used Chrome viewport and touch emulation. Physical device testing, cross-browser checks, lint, and a permanent automated suite remain pending. Express, MongoDB, and production hosting checks are scheduled for later milestones.

## Later milestones

- Run the project's lint, automated tests, and production build once those commands exist. Record commands, versions, and outcomes.
- Compare the home and shared layout across the three Day 1 viewport sizes. Exercise keyboard navigation, form labels, loading/empty/error states, direct navigation and refresh, and console errors.
- Use an isolated test database for validation, authentication and role checks, order totals, stock, and persistence across requests or browser sessions where applicable.
- Repeat approved customer journeys and production health, direct navigation, and persistence checks after deployment. Record defects with steps to reproduce and re-test them after fixes.
