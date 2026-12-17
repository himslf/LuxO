# LuxOptics Data Contract

## Canonical dataset
The source file is `data-port/assets/data/LuxOptics.sqlite`, published at `https://data.himslf.com/assets/data/LuxOptics.sqlite`. The apps read it in the browser through SQL.js. The source remains read-only.

## Exact tables and seed row counts
| Table | Rows | Key purpose |
|---|---:|---|
| company_profile | 1 | Company profile |
| stores | 24 | Store locations and targets |
| employees | 169 | Workforce records |
| supplier_invoices | 30 | Vendor invoices |
| inventory | 1,919 | Store-product system stock |
| physical_counts | 1,919 | Physical cycle counts |
| products | 200 | Product catalog |
| brands | 25 | Normalized designer directory |
| sales | 1,500 | Transaction headers |
| sale_items | 2,926 | Transaction lines |
| refunds | 55 | Refund/return records |

## Product catalog mapping
The storefront joins `products.brand_id` to `brands.brand_id` and selects:
`product_id`, `sku`, `product_name`, `brand_name`, `category`, `frame_shape`, `material`, `gender_target`, and `list_price`.

Brand names and product names therefore come from the actual LuxOptics seed database. Real-world eyewear brand names are used as fictional portfolio data; no brand affiliation or authorization is implied.

## Inventory reconciliation
Operations HQ compares `inventory.system_qty_on_hand` with `physical_counts.physical_qty_counted`, joining on both `store_id` and `product_id`. A mismatch is an investigation candidate, not an automatic stock adjustment.

## Important boundary
This is a browser-side read-only view of the static seed database. Local shopping bags and workflow tasks are not shared or written back to SQLite. A true shared operational platform still requires a secured server API, persistent transactional database, authentication, role permissions, and audit history.
