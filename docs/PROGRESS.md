# Development progress

## Day 1 · December 1, 2026

**Status** · Discovery complete, with one storefront page added at the user's request.

### Completed

- Audited the empty local workspace and verified the installed Windows toolchain. GitHub displayed an empty designated repository, and `git ls-remote --symref` returned no published refs.
- Inspected the rendered storefront and public client routes. Reviewed three homepage viewport captures. Verified category tile filtering, the catalog search empty state and reset, and product quantity changes. Recorded the remaining gaps in [testing](TESTING.md).
- Created `AGENTS.md`, `README.md`, and five documents under `docs/` covering requirements, schedule, design reference, progress, and testing.
- Added the Vite/React homepage with an original product image, responsive layout, and category filtering over four sample products. Updated the README with local startup and build commands.

### Decisions and open issues

- Started the homepage using Vite and conventional CSS. The first page uses same-page links and local sample data. Routing and backend decisions remain open. Endpoint candidates and persistence options are recorded in [requirements](REQUIREMENTS.md).
- Used a light green visual style and an original headphones image while authorization to reuse the reference design and assets remains unconfirmed.

The [homepage photograph](../public/images/studio-headphones.jpg) was made with built-in ImageGen. The prompt was “Photorealistic product photography for a small tech storefront homepage, single unbranded graphite over-ear headphones, upright in a three-quarter view on a dark teal rectangular studio plinth with soft mint rim lighting, deep green seamless studio background, centered object with generous breathing room around the headband, refined matte textures, square composition, no text, logos or watermark.”
- Reference defects include direct-route 404s, a broken Categories link, the mobile hero clipping, and mock account/admin screens exposed by the client. Scope beyond the observed storefront, including operational admin and connected services, needs supervisor clarification. Confirm design and asset reuse rights before implementing close visual parity.

### Commit and next session

- The local `main` branch already contains `9751237` (`docs: document reference website requirements`). `origin` is configured to the designated GitHub repository.
- The homepage was committed locally as `66962c9` (`feat: add storefront homepage`). The code-only publication has its own commit, recorded below.

### Day 1 publication follow-up · December 2, 2026

- Published the eight storefront source, asset, and configuration files as `cc86b13e27d0d10489a0a51a5444430770db4d08` (`feat: add storefront homepage`) from local `storefront-publish` to `Bheshraj-git/Eshop` on `main`. Verified the remote hash. Local `main` retains the full project history and discovery documents.
- GitHub denied the same push to `cloudswebnepal8/react-sooty` with HTTP 403 for `Bheshraj-git`. A repository maintainer must grant write access before the push can be retried with this account.

## Day 2 · December 2, 2026

- Separated the React bootstrap, homepage, and temporary catalog. Kept the existing Vite commands, styles, and public assets in place.
- Documented the client and API layout and added a placeholder-only `server/.env.example`. Routing is planned for Day 5. Express and MongoDB startup are planned for Day 7.
- Documented the local `main` and `storefront-publish` workflow. Future code-only updates can build on the commit already published to the personal repository.
- Published only the three Day 2 frontend files to `Bheshraj-git/Eshop` on `main` as `7d411f15193e8327845657cb64480db0dd492719` (`Updated Frontend Changes`). Verified the remote hash.
- Attempted to publish the same commit to `cloudswebnepal8/react-sooty`. GitHub returned HTTP 403 for `Bheshraj-git`, and a remote check confirmed that `main` was still absent.

## Day 3 · December 2, 2026

- Completed the shared layout ahead of the December 3 plan date with the user's approval. The React layout wraps the existing homepage with a header, navigation, a main landmark, and a footer.
- Kept Home and Featured visible across widths. Added a keyboard skip link, a footer Back to top link, and shared values for the content width, gutters, focus color, and link height. Navigation uses the existing homepage anchors until Day 5 routing.
- The production build passed. Chrome checks passed at desktop, tablet, and two mobile widths. See [testing results](TESTING.md).

## Day 4 · December 2, 2026

- Completed the homepage ahead of the December 4 plan date with the user's approval. Applied the reference's dark navy palette and section hierarchy using Eshop's own layout, copy, and imagery. Added category tiles, product imagery and price comparisons, offers, store benefits, and illustrative customer stories.
- Added a working in-memory sample bag with add and remove actions. Category tiles and offers update the existing homepage filter. The primary header links remain available at narrow widths.
- Rechecked the live reference and reviewed the local homepage in Chrome at desktop, tablet, and mobile widths. The production build and interaction checks passed. See [design reference](DESIGN_REFERENCE.md) and [testing results](TESTING.md).
- Published the eight Day 3 and Day 4 frontend files to personal `Bheshraj-git/Eshop` on `main` as `ea977a3d255b242e3f6004b53f9c3dcaa203ee7e` (`overall homepage colour palette updated`). Verified the remote hash.

## Day 5 · December 2, 2026

- Added React Router and public routes for the catalog, category directory, product details, cart, wishlist, checkout, contact, sign-in, registration, and password recovery. Added fallback states for unknown routes and products.
- Shared the sample products and item actions between the homepage and routed pages. The URL stores catalog filters. Browser storage retains the guest cart and wishlist. Cart and checkout totals use prices in integer cents.
- Checkout and account/contact forms are frontend previews. Profile, invoice, and administration remain open scope items. Express and MongoDB work will begin after the frontend milestones.
- Verified direct links and hard refreshes, navigation and focus, cart and wishlist persistence, totals, form validation, and four viewport sizes against the local production build. See [testing results](TESTING.md).
- Published the 13 Day 5 frontend files to personal `Bheshraj-git/Eshop` on `main` as `a0fa196a27c56cbb8e9a9878d3dc3ee5e2b63758` (`added storefront routs and previews`). Verified the remote hash.

## Day 6 · December 3, 2026

- Completed responsive and keyboard polish ahead of the December 6 plan date with the user's approval. Enlarged routed text links and form controls, moved cart line totals below the item details at narrower widths, and aligned product card headings with each page's heading structure.
- Preserved keyboard focus at quantity limits and made Back to top return focus to the header. Price filters accept decimal entry and associate invalid fields with the results message. The frontend continues to use the sample catalog and browser storage.
- The production build and 18 Chrome route checks at five viewport widths passed. Keyboard navigation, quantity limits, catalog validation, cart and wishlist persistence and removal, checkout preview, and registration preview also passed. See [testing results](TESTING.md).
- Reviewed the designated GitHub remote. It still reports no published refs, and write access was previously denied.
- Day 7 covers Express startup, MongoDB connectivity, API health, and connection error handling. Day 7 awaits approval.
