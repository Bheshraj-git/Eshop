# Eshop

Eshop is a MERN internship project based on a deployed e-commerce reference. The target completion date is December 17, 2026. The official deadline is December 18, 2026.

- [Reference deployment](https://react-sooty-eta.vercel.app/)
- [Designated GitHub repository](https://github.com/cloudswebnepal8/react-sooty)

## Local development and deployment

The React storefront includes the homepage, catalog, product details, categories, cart, wishlist, checkout preview, and contact and account previews. It reads the catalog from the Express API backed by MongoDB. The cart and wishlist are saved in the current browser.

Use Node.js `22.12+` or a supported newer release. From the repository root, install the locked dependencies and start Vite.

```powershell
npm ci
npm run dev
```

Open the local URL printed by Vite. Use `npm run build` to generate `dist/` and `npm run preview` to serve the production build locally.

Vite forwards `/api` requests to Express at `http://127.0.0.1:3001` in both dev and preview. Start the API and seed the development database as described below. If Express uses another port or origin, set `ESHOP_API_TARGET` in the root `.env` using the root `.env.example` as a template.

### Start the API

Create `server/.env` from `server/.env.example` and set `MONGODB_URI` to a reachable MongoDB database. For a local MongoDB instance on its default port, use `mongodb://127.0.0.1:27017/eshop`. Keep credentials in `server/.env` or your environment. The API listens on `127.0.0.1:3001` by default. Set `HOST` or `PORT` to override those defaults.

Run this command from the repository root in a separate terminal.

```powershell
npm run server
```

After startup, run `Invoke-RestMethod http://127.0.0.1:3001/api/health`. The endpoint returns HTTP 200 with `{"status":"ok","database":"connected"}` when MongoDB responds and HTTP 503 if it becomes unavailable. If the initial connection fails, the API exits before opening its HTTP listener.

### Load the sample catalog

With `MONGODB_URI` pointing to your development database, run `npm run seed:catalog`. The command inserts or refreshes the four sample categories and products by ID and preserves other records.

| Endpoint | Response |
| --- | --- |
| `GET /api/categories` | An array of categories with `id`, `name`, and `description`. |
| `GET /api/products` | An array of products. Optional filters are `q` for a name search, `category` for a category ID, `min` and `max` for dollar amounts, and `sort` for `featured`, `price-low`, `price-high`, or `name`. |
| `GET /api/products/studio-headphones` | A product with `id`, `name`, `description`, `categoryId`, `price`, `previousPrice`, and `image`. Prices are in integer cents. `previousPrice` is null when there is no previous price. |

Empty lists return HTTP 200 with `[]`. Invalid product IDs or filters return HTTP 400. Unknown product IDs return HTTP 404. Catalog routes return HTTP 503 when MongoDB is unavailable.

### Project structure and configuration

- `src/main.jsx` starts React. `src/components/StorefrontLayout.jsx` provides the shared layout, `src/pages/` holds page components, and `src/data/catalogApi.js` reads and validates API responses. Shared CSS lives in `src/styles.css` and static assets live in `public/`.
- `server/index.js` starts the Express API. `server/app.js` defines the health endpoint and centralized JSON error responses. The catalog uses `server/routes/catalog.js`, `server/controllers/catalog.js`, and `server/models/catalog.js`. The seed command reads fixture data from `shared/catalog.js`.
- React Router runs the routes in `src/App.jsx`. Vite serves direct routes in development and preview. The production host needs to forward `/api/*` to Express and serve `index.html` for storefront page URLs.

### Automated Tests & Production Deployment

Run the unit and API test suite:

```powershell
npm test
```

For production hosting:
1. **Backend (Render / Railway / Fly.io)**: Deploy the Node.js server (`npm run server`) with `HOST=0.0.0.0`, `NODE_ENV=production`, `MONGODB_URI`, and `PORT` configured in the host environment. Run `npm run seed:catalog` once against the production database.
2. **Frontend (Vercel)**: `vercel.json` configures the SPA fallback to `/index.html`. Before deploying, add a `/api/:path*` rewrite in `vercel.json` before the catch-all rule pointing to your deployed Express API origin so same-origin `/api` requests and session cookies work seamlessly.

### Git workflow

Use local `main` as the integration branch. Review each day's files and commit messages before creating focused commits. Use `storefront-publish` for approved application changes to the personal repository. Keep the project notes under `docs/` in the local workspace.

Before an approved push, verify both remote histories and inspect the commit range and file list from `storefront-publish`. Publish to each repository's `main` only when the update is a fast-forward or the remote branch does not yet exist. Verify the published hash on each remote. The assigned repository is `origin`; it still needs write access for `Bheshraj-git`.

## Project documentation

- [Development rules](AGENTS.md)
- [Requirements and assumptions](docs/REQUIREMENTS.md)
- [17-day development plan](docs/DEVELOPMENT_PLAN.md)
- [Development progress](docs/PROGRESS.md)
- [Design reference](docs/DESIGN_REFERENCE.md)
- [Testing procedures and results](docs/TESTING.md)
