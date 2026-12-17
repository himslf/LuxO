# Integration Notes — Canonical LuxOptics Seed

## Source of truth today

The canonical practice dataset is the SQLite file at `data-port/assets/data/LuxOptics.sqlite`, published through `https://data.himslf.com/assets/data/LuxOptics.sqlite`. The storefront and Operations HQ read this file in the visitor's browser using the existing SQL.js WASM runtime hosted at `data.himslf.com/vendor/`.

This integration is read-only. It does not write to the source database, does not create shared customer orders, and does not synchronize visitor cart or task state between users.

## Exact existing tables

The database schema metadata in `data-port/src/data/luxoptics-schema.js` documents 11 tables:

| Table | Seed rows | Purpose |
|---|---:|---|
| company_profile | 1 | Company identity and positioning |
| stores | 24 | Store locations, tiers, sales targets |
| employees | 169 | Employees and store relationships |
| supplier_invoices | 30 | Vendor billing and payment status |
| inventory | 1,919 | System stock by store and product |
| physical_counts | 1,919 | Counted stock by store and product |
| products | 200 | SKU catalog, brand FK, category, material, price |
| brands | 25 | Designer / eyewear brand directory |
| sales | 1,500 | Transaction headers |
| sale_items | 2,926 | Product-level transaction lines |
| refunds | 55 | Returns and refund records |

## Catalog query

The storefront uses the actual normalized relationship:

```sql
SELECT
  p.product_id, p.sku, p.product_name,
  b.brand_name, p.category, p.frame_shape,
  p.material, p.gender_target, p.list_price
FROM products AS p
LEFT JOIN brands AS b ON b.brand_id = p.brand_id
WHERE p.active_flag = 1
ORDER BY b.brand_name, p.product_name;
```

Brand labels and product names are taken from the real LuxOptics seed rows. The brand names refer to real eyewear businesses; the fictional retailer and all synthetic product, price, inventory, employee, and transaction records remain a portfolio simulation. No manufacturer affiliation is implied.

## Inventory reconciliation

Operations HQ compares `inventory.system_qty_on_hand` with `physical_counts.physical_qty_counted`, joining on both `store_id` and `product_id`. This is an investigation view, not an automatic stock adjustment. A variance must be reviewed before any adjustment workflow is approved.

## Next backend phase

A true shared operational system requires a server-side API and a persistent transactional database. Recommended future modules:
- authenticated users, roles, store scope, and permission checks;
- product and brand catalog service;
- inventory ledger and adjustment approvals;
- order lifecycle and returns;
- supplier invoice review;
- employee directory with restricted access;
- workflow tasks and immutable audit events.

Do not expose employee salary fields or sensitive personnel records in the public storefront. Do not treat browser-side JavaScript or localStorage as security controls.
