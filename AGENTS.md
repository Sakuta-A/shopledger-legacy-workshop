# ShopLedger

ShopLedger is a Node.js and Express point-of-sale app. The browser UI uses plain HTML, CSS, and JavaScript. Data is stored in a JSON file.

- `server.js` serves the UI in `public/`, mounts the API routers, and serves printable invoices.
- `routes/` contains the product, order, customer, and report routers.
- `lib/` contains storage, inventory, orders, pricing, coupons, tax, invoices, the Khata ledger, dates, and reporting.
- `config.js` contains shop settings, GST rates, coupons, and the server port. `data/db.json` holds the app data.

Use `npm install` to install the existing dependencies, `npm start` to run the app, and `node --test` to run the tests.

- Write characterization tests before changing behavior.
- Change only the application module the ticket covers.
- Tests must use in-memory data and never touch `data/db.json`.
- Add no dependencies.
