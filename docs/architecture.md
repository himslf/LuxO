# LuxOptics / LuxO Architecture

## Current connected portfolio
- **LuxO storefront** — reads active products and designer names from the canonical LuxOptics SQLite seed.
- **Operations HQ** — reads the same seed data for inventory-count variances, store footprint, sales-channel mix, refund reasons, and supplier invoice review. Its task queue is browser-local.
- **data.himslf.com** — SQL learning and analytics workbench using the same SQLite seed file.

## Current data flow
```text
LuxO storefront ───────┐
                      ├── Read-only browser bridge (SQL.js)
Operations HQ ────────┘             │
                                    ▼
                    data.himslf.com / LuxOptics.sqlite
                                    │
                         SQL learning workbench
```

This is a shared **source dataset**, not a shared writable backend. Each visitor downloads a browser-local SQLite copy. The workbench's own changes are session-local and do not become live store data.

## Future operational architecture
```text
LuxO storefront ─┐
                 ├── Authenticated API ── PostgreSQL
Operations HQ ──┘          ├── inventory ledger
                            ├── order / return lifecycle
                            ├── supplier workflow
                            ├── employee / store permissions
                            └── immutable audit events

data.himslf.com ── versioned seed data + analytics / SQL sandbox
```

Before implementing write workflows, introduce server-side authorization, least-privilege roles, validated transactions, idempotency, audit logs, backups, and environment-secret handling. Never expose employee salary or sensitive personnel data in the public storefront.
