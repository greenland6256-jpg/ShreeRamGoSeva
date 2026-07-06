# Shree Ram Go Seva 🐄 - Milk Dairy Management PWA

A complete, **100% offline** Progressive Web App for managing a milk dairy /
milk delivery business - customers, daily milk entries, payments, and
printable reports. Built with **only HTML, CSS, Bootstrap 5 and vanilla
JavaScript**. No React/Angular/Vue, no Node.js/PHP backend, no Firebase, no
MySQL. All data lives in the browser's **IndexedDB**.

Interface labels are shown in **English / Marathi** throughout for ease of
use by local dairy staff.

---

## 1. Running the app

Because the app uses ES6 modules (`<script type="module">`) and a Service
Worker, it must be served over `http://` or `https://` (browsers block
modules and service workers on the bare `file://` protocol). Two easy
options:

**Option A - Python (already on most systems):**
```bash
cd ShreeRamGoSeva
python3 -m http.server 8080
```
Then open `http://localhost:8080/index.html` in your browser.

**Option B - VS Code "Live Server" extension:** right-click `index.html` →
"Open with Live Server".

Once opened over http(s), it becomes installable and works fully offline
for every visit after the first (the service worker caches everything,
including Bootstrap/Font Awesome/fonts, on first load).

## 2. Installing as an app

- **Android/Chrome/Edge:** an "Install App" button appears bottom-right once
  the browser detects the app is installable, or use the browser menu →
  "Install app" / "Add to Home screen".
- **iOS/Safari:** Share button → "Add to Home Screen".

## 3. Project structure

```
ShreeRamGoSeva/
├── index.html          Dashboard (stats + quick actions)
├── customers.html       Customer add/edit/delete/search
├── milk.html            Daily milk entries (auto amount calculation)
├── payments.html         Payments + printable receipts
├── reports.html          Daily / Monthly / Ledger / Pending reports
├── settings.html         Dairy profile, stored locally
├── css/
│   └── style.css        Green + White Material-style theme, dark mode
├── js/
│   ├── app.js            Shared utilities, navbar, theme, dashboard logic
│   ├── database.js       IndexedDB wrapper (all CRUD lives here)
│   ├── customers.js      Customers page logic
│   ├── milk.js           Milk Entry page logic
│   ├── payments.js       Payments page logic
│   ├── reports.js        Reports page logic
│   ├── settings.js       Settings page logic
│   └── pdf.js            Print / "Export PDF" helper
├── manifest.json         PWA manifest (inline SVG icons - no image files needed)
├── service-worker.js     Full offline caching (app shell + CDN assets)
└── README.md
```

## 4. Data model (IndexedDB - database `ShreeRamGoSevaDB`)

| Store         | Key         | Fields |
|---------------|-------------|--------|
| `customers`   | `id` (auto) | name, mobile, address, milkType, morningQty, eveningQty, rate, active |
| `milkEntries` | `id` (auto) | customerId, date, morning, evening, total, rate, amount |
| `payments`    | `id` (auto) | customerId, date, amount, mode, remarks |
| `settings`    | `key='main'`| dairyName, address, mobile, upiId, footer |

Pending balance for a customer is always **computed on the fly** as
`(sum of milkEntries.amount) - (sum of payments.amount)` — never stored
redundantly, so it can never go out of sync.

## 5. Reports & PDF export

The **Export PDF** button does not use a third-party PDF library (which
would need a CDN download and would work against the "100% offline" goal).
Instead it builds a clean, letterhead-styled HTML document and calls the
browser's native print dialog, where **"Save as PDF"** is available on
every modern browser/OS as a print destination. This keeps the whole app
dependency-free and fully reliable offline.

## 6. Notes on the Dashboard's "Monthly Expense" card

This build's object stores are exactly `customers`, `milkEntries`,
`payments` and `settings` (no separate expenses ledger), so **Monthly
Expense** genuinely reflects ₹0.00 recorded expenses rather than a fake
number — there is currently no data-entry flow for dairy operating
expenses in this version.

## 7. Browser support

Tested against current Chrome, Edge and Firefox (desktop & Android).
Requires IndexedDB and Service Worker support, available in all modern
browsers.

## 8. Resetting data

Data is stored only in your browser's IndexedDB for this origin. To wipe
everything: browser settings → Site settings → find this site → **Clear
data**, or open DevTools → Application → IndexedDB → delete
`ShreeRamGoSevaDB`.
