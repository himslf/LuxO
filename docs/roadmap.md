# LuxOptics Connected Systems Roadmap

## Phase 1 — Customer storefront foundation
- [x] Responsive customer-facing storefront shell
- [x] Real designer brand names with fictional portfolio SKUs/models
- [x] Search, category filters, sort, product detail, demo bag, simulated checkout
- [x] Explicit SQL-compatible product field mapping
- [ ] Replace generic editorial imagery with a consistent, properly licensed eyewear image set
- [ ] Validate the demo catalog against the actual SQLite product rows

## Phase 2 — Canonical data and integration
- [ ] Inspect and document the full SQLite schema and seed-data version
- [ ] Add a normalized brand / product-variant model without breaking existing SQL exercises
- [ ] Define API contracts for catalog, store availability, orders, returns, and locations
- [ ] Create migration/seed scripts and automated schema checks
- [ ] Decide whether PostgreSQL is the shared operational database and define sync direction

## Phase 3 — Operations HQ
- [ ] Role-based sign-in and permissions
- [ ] Store dashboard and operational KPI views
- [ ] Product and inventory management
- [ ] Physical-count reconciliation and discrepancy workflow
- [ ] Employee directory using synthetic records only
- [ ] Document repository with access controls
- [ ] Task queues, approvals, audit events, and exception handling

## Phase 4 — Connected commerce
- [ ] Catalog served by the shared API
- [ ] Store-specific availability with explicit reservation logic
- [ ] Order lifecycle and return/refund workflows
- [ ] Integration tests proving storefront actions create expected operational events

## Phase 5 — Portfolio presentation
- [ ] Architecture diagram and data dictionary
- [ ] Process maps and business requirements
- [ ] SQL audit queries and Power BI KPI definitions
- [ ] ServiceNow-style workflow / case management demonstration
- [ ] Deployment, accessibility, security, and test documentation
