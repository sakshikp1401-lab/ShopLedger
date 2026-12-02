# Repository Guidelines

## Stack

- Node.js with CommonJS modules, Express 4, and body-parser 1.
- Express serves plain HTML, CSS, and JavaScript from `public/`. Application data lives in `data/db.json`.

## Module map

- `routes/customers.js` lists customer accounts and records Khata settlements.
- `routes/orders.js` lists, retrieves, creates, and cancels orders.
- `routes/products.js` lists and filters products and lists active coupons.
- `routes/reports.js` serves dashboard and GST reconciliation reports, cart pricing previews, and data export.
- `lib/coupons.js` normalizes codes, checks eligibility, and calculates discounts.
- `lib/dates.js` formats and normalizes dates and derives fiscal-year labels.
- `lib/inventory.js` checks sellable stock, deducts stock, releases reservations, and summarizes inventory.
- `lib/invoice.js` recalculates invoice figures and renders printable HTML.
- `lib/ledger.js` handles customer balances, Khata charges and reversals, and settlements.
- `lib/orders.js` adds, retrieves, cancels, and filters order records.
- `lib/pricing.js` allocates coupon discounts across lines and computes checkout GST and totals.
- `lib/reports.js` aggregates dashboard metrics and compares invoice figures with saved order totals and GST.
- `lib/store.js` reads and writes the JSON database and maintains the audit log.
- `lib/tax.js` resolves item GST rates and splits GST into CGST and SGST.

## Commands

- `npm start` runs `node server.js` on port 3000 by default. Set `PORT` to override it.
- `node --test` runs Node.js test discovery. The repository currently has no test files, and `npm test` is a failing placeholder.

## Rules

1. Write characterization tests before changing behaviour.
2. Change only the modules named in the ticket.
3. Use in-memory data in tests. Tests must never read or write `data/db.json`.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

The printable invoice total and GST breakdown can differ from what the customer was billed. Checkout stores its totals, and the invoice recalculates them separately.

Edit `lib/invoice.js`. Edit `lib/tax.js` only if the fix requires it.
