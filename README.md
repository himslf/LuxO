# LuxO — LuxOptics Customer Storefront

LuxO is the customer-facing commerce simulation in the LuxOptics portfolio. It is designed to become the front end of the same fictional retail business represented in [data.himslf.com](https://data.himslf.com).

## Brand and data integrity

The demo catalog uses real eyewear brand names (including Prada, Dior, Tiffany & Co., Fendi, Gucci, Ray-Ban, Oliver Peoples, Persol, Tom Ford, Burberry, Versace, and Coach). Product records, model names, prices, inventory, customers, and transactions are fictional and are not manufacturer-authorized listings.

The data contract is intentionally compatible with the existing LuxOptics SQL vocabulary: `products.product_id`, `sku`, `product_name`, `category`, `material`, `list_price`; and the operational tables `inventory`, `stores`, `sales`, and `refunds`.

## Run locally

```bash
python3 -m http.server 8000
```
Open http://localhost:8000.

## Current scope

- Responsive storefront with real-brand-inspired catalog labels and fictional demo products.
- Search, category filters, sorting, product details, shopping bag, and simulated checkout.
- No payment processing, real customer accounts, or live stock reservation.
- Integration contract and roadmap in `docs/`.

## Connected portfolio

- SQL / analytics: https://data.himslf.com
- Storefront: https://luxo.himslf.com
- Operations HQ: planned companion application
- Shared future platform: API + PostgreSQL, with explicit mappings to the existing LuxOptics SQLite seed dataset.

**Portfolio simulation only. Do not enter real payment details or personal information.**
