#!/usr/bin/env python3
"""Validate LuxO's read-only integration contract against the canonical LuxOptics SQLite seed."""
import argparse
import sqlite3
import sys

EXPECTED_ROWS = {
    "company_profile": 1,
    "stores": 24,
    "employees": 169,
    "supplier_invoices": 30,
    "inventory": 1919,
    "physical_counts": 1919,
    "products": 200,
    "brands": 25,
    "sales": 1500,
    "sale_items": 2926,
    "refunds": 55,
}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--db", required=True)
    args = parser.parse_args()
    db = sqlite3.connect(f"file:{args.db}?mode=ro", uri=True)
    try:
        tables = {row[0] for row in db.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
        )}
        missing = set(EXPECTED_ROWS) - tables
        if missing:
            raise SystemExit(f"Missing expected tables: {sorted(missing)}")
        for table, expected in EXPECTED_ROWS.items():
            actual = db.execute(f'SELECT COUNT(*) FROM "{table}"').fetchone()[0]
            if actual != expected:
                raise SystemExit(f"{table}: expected {expected} rows, found {actual}")
        catalog_count = db.execute("""
            SELECT COUNT(*)
            FROM products p
            LEFT JOIN brands b ON b.brand_id = p.brand_id
            WHERE p.active_flag = 1
        """).fetchone()[0]
        if catalog_count <= 0:
            raise SystemExit("No active products returned by storefront catalog join.")
        brand_count = db.execute("""
            SELECT COUNT(*) FROM brands
            WHERE active_flag = 1 AND TRIM(brand_name) <> ''
        """).fetchone()[0]
        if brand_count <= 0:
            raise SystemExit("No active designer brand names found.")
        variance_count = db.execute("""
            SELECT COUNT(*)
            FROM inventory i
            JOIN physical_counts pc
              ON pc.store_id = i.store_id AND pc.product_id = i.product_id
            WHERE pc.physical_qty_counted <> i.system_qty_on_hand
        """).fetchone()[0]
        # Confirm all dashboard query columns exist and can be selected.
        db.execute("SELECT sales_channel FROM sales LIMIT 1").fetchall()
        db.execute("SELECT refund_reason FROM refunds LIMIT 1").fetchall()
        db.execute("SELECT invoice_number, vendor_name, due_date, amount_billed, payment_status FROM supplier_invoices LIMIT 1").fetchall()
        db.execute("SELECT first_name, last_name, job_title, department, store_id, employment_status FROM employees LIMIT 1").fetchall()
        print("LuxOptics seed validation passed.")
        print(f"Tables: {len(EXPECTED_ROWS)} | Active catalog rows: {catalog_count} | Active brands: {brand_count} | Count variances: {variance_count}")
    finally:
        db.close()

if __name__ == "__main__":
    main()
