# LuxO — LuxOptics Connected Retail Simulation

LuxO is the customer-facing and internal-operations experience for the LuxOptics fictional retail business. It stays aligned with the canonical SQL dataset used by [data.himslf.com](https://data.himslf.com).

## Applications
- `index.html` — customer-facing eyewear storefront.
- `operations.html` — Operations HQ dashboard for store, inventory, sales, refund, invoice, and workflow review.
- `shared/luxoptics-db.js` — read-only browser bridge to the canonical SQLite seed database hosted by data.himslf.com.

## Run locally
Serve the repository root over HTTP:
```bash
python3 -m http.server 8000
```
Open http://localhost:8000 or http://localhost:8000/operations.html.

## Data integrity
The canonical SQLite file contains 11 tables: company_profile, stores, employees, supplier_invoices, inventory, physical_counts, products, brands, sales, sale_items, and refunds. The storefront queries the real `products` and `brands` tables, including the `products.brand_id → brands.brand_id` relationship. It does not maintain a competing hand-written product catalog.

Operations HQ reads the same seed database and displays seeded aggregates and review samples. Workflow tasks created in the HQ demo are stored only in the current browser's localStorage.

## Current limitations
This is a portfolio simulation, not a live retailer. The seed database is read-only from these apps. The cart and task queue are local browser demos. There is no shared API, authentication, real-time inventory reservation, payment processing, or server-side order creation yet.

See `docs/architecture.md`, `docs/data-contract.md`, `docs/integration.md`, and `docs/roadmap.md`.

## GitHub Pages deployment

A GitHub Actions workflow in `.github/workflows/deploy-pages.yml` deploys the repository root to GitHub Pages on pushes to `main`. The repository custom-domain file is `CNAME` (`luxo.himslf.com`). Cloudflare DNS must point the subdomain to GitHub Pages and GitHub Pages must report the custom domain as verified before the public URL is considered live.
