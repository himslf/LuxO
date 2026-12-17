# LuxOptics / LuxO Architecture

## Applications

1. **LuxO storefront** — customer-facing catalog and simulated shopping journey.
2. **Operations HQ** — planned internal workspace for store operations, employee records, inventory, document handling, workflow queues, and audit history.
3. **data.himslf.com** — learning and analytics surface; currently runs a browser-local SQLite copy of the LuxOptics seed database.

## Target architecture

```text
LuxO storefront ─┐
                 ├── Shared API ── PostgreSQL ── operational records
Operations HQ ──┘         │
                           ├── authentication + role permissions
                           ├── document/object storage
                           └── audit/event history

data.himslf.com ── versioned synthetic seed dataset / SQL learning sandbox
```

The current data.himslf.com SQLite engine is intentionally browser-local and writable only within each visitor's session. It is not a live production database and must not be described as the shared backend. The future API will be a separately designed integration.

## Product identity and SQL compatibility

The existing SQL curriculum references the following product attributes: `product_id`, `sku`, `product_name`, `category`, `material`, and `list_price`. Storefront demo records preserve these field names and use product names beginning with real designer brands so existing LIKE exercises (for example Prada, Dior, and Tiffany) remain conceptually relevant.

## Operational lifecycle (target)

- Product assortment is managed centrally.
- Store-specific available-to-sell quantity is derived from inventory records.
- A simulated order would reserve/decrement stock only through a validated backend transaction.
- Returns/refunds create linked records and inventory disposition events.
- Operations HQ exposes exception queues and controlled actions with role checks.
- Important changes create immutable audit events.

## Security and realism

No real customer/employee personal data, payment details, or credentials belong in this public demo. Before adding operational records or authentication, implement server-side authorization, least-privilege roles, input validation, audit trails, backups, and environment-secret handling. A front-end-only check is not authorization.
