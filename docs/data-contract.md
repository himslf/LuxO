# LuxOptics Data Contract

This document keeps the customer experience aligned with the existing LuxOptics SQL workbench without falsely implying a live connection.

## Existing SQL vocabulary observed in data.himslf.com

The current SQL lessons explicitly query:

### products
- `product_id`
- `sku`
- `product_name`
- `category`
- `material`
- `list_price`

### inventory
- `inventory_id`
- `store_id`
- `product_id`
- `system_qty_on_hand`
- `reorder_point`
- `last_count_date`

### stores
- `store_id`
- `store_name`
- `city`
- `state`
- `store_tier`
- `annual_sales_target`

### sales / refunds / supplier invoices / employees
The SQL curriculum also references sales transaction headers, refunds, supplier invoice records, and employee/store relationships. Use the actual SQLite schema as the authority when implementing adapters; do not infer additional columns from UI needs.

## Storefront catalog mapping

The current front-end demo uses these matching product fields:
- `product_id` — numeric demo identifier
- `sku` — fictional LuxOptics SKU
- `product_name` — brand + model display string
- `category` — Optical Frame, Sunglasses, or Blue Light Frame
- `material` — frame material
- `list_price` — fictional USD list price

Additional presentation-only fields (brand, model, image) are kept separate from the SQL-compatible core. When a backend is introduced, derive brand from a normalized brand relation or a documented parsing/migration step rather than relying permanently on string parsing.

## Inventory contract

A future store availability endpoint should join inventory to products by `product_id` and stores by `store_id`. The UI must distinguish system on-hand, reserved, damaged/hold, and available-to-sell quantities once those concepts exist in the authoritative schema. Do not promise live availability from the present static catalog.

## Dataset governance

- Keep the canonical seed dataset in data.himslf.com.
- Treat the SQLite database and its schema as source-of-truth for current practice queries.
- Version any schema changes and update SQL lessons, data dictionary, and Operations HQ mappings together.
- If a field is added to support a real workflow, document the reason and migration; avoid silently changing existing column names or breaking lessons.
