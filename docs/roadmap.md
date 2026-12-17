# LuxOptics Connected Systems Roadmap

## Phase 1 — Storefront + source alignment
- [x] Responsive customer storefront foundation
- [x] Use actual brand and product rows from canonical SQLite seed
- [x] Preserve existing SQL product/brand relationships
- [x] Search, category filters, sorting, product detail, demo cart, simulated checkout
- [ ] Verify cross-origin database loading on deployed domain

## Phase 2 — Operations HQ
- [x] Operations dashboard shell
- [x] Seed table-count overview
- [x] Inventory / physical-count variance investigation view
- [x] Store footprint, sales channel, refund reason, supplier invoice views
- [x] Browser-local workflow task demonstration
- [ ] Add drill-down by store, brand, SKU, invoice status, and date
- [ ] Add process maps, ownership, approval criteria, and audit requirements

## Phase 3 — Shared operational backend
- [ ] Define business requirements and API contracts
- [ ] Choose managed PostgreSQL / hosting platform
- [ ] Implement authentication and role-based access
- [ ] Implement inventory ledger and controlled stock adjustments
- [ ] Implement order lifecycle, returns, and supplier workflows
- [ ] Add immutable audit events and automated tests

## Phase 4 — Portfolio proof
- [ ] Reconcile storefront product totals against database totals
- [ ] Build SQL exception queries that match Operations HQ
- [ ] Define Power BI KPIs and measures from the same data model
- [ ] Demonstrate a workflow from exception detection through review and resolution
- [ ] Document deployment, security, accessibility, and test coverage
