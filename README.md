# Lune — Midnight Tavern Ledger

A cozy, zero-build, dark-mode Progressive Web App (PWA) for tracking personal daily spending in **IDR (`Rp`)**. Built for fast one-handed phone use with zero accounts, zero cloud sync, and zero external dependencies.

## Features

- **Cozy Dark-Mode Only:** Dusky twilight-plum wallpaper, candlelit brass accents, sleeping fox & lantern hero art, and painted storybook category icons (including a flying broomstick for `Ojek`).
- **One-Handed Fast Logging:** Always-reachable thumb-zone **Add Spending** button, custom IDR numpad with `00` and `000` keys, quick category chips, Today/Yesterday/date picker, and optional note.
- **Quick Charms (1-Tap Presets):** Instant logging shortcuts (`Kopi`, `Makan`, `Parkir`, `Ojek`, or your own custom charms with icon pickers) with an undo toast.
- **Recurring Fixed Bills:** Track subscriptions/bills (Wi-Fi, Spotify, gym). When due, a 1-tap `Log` / `Skip` banner appears on **Today**.
- **Monthly Budget & Payday Cycle:** Optional monthly budget limit with progress bar and **Safe / day** pace. Choose calendar month (`Day 1`) or your payday start day (`1–28`).
- **Insights:** Average monthly spend, daily average, projected month-end total, 6-month trend bar chart, Fixed vs Daily split, category breakdown with month-over-month deltas, and top 3 biggest spends.
- **History:** Toggle between current cycle and all time, search notes/categories, filter by category, edit or delete entries.
- **Local-First Storage & Export:** Stored in IndexedDB on your device. Export expenses to Excel/Google Sheets CSV (current cycle or all time) and save/restore full JSON backups.

## Run Locally

No Node.js or build step required. With JDK 21 installed:

```powershell
jwebserver -p 4173 -d c:\Money_tracker
```

Then open `http://127.0.0.1:4173/` in your browser.

## Install on Your Phone (iPhone & Android)

To install as a real offline home-screen app, host the folder once over `https://` using any free static host (all paths are relative, so it works at root or a subpath):

- **Cloudflare Pages:** Drag & drop the `Money_tracker` folder in the dashboard (Direct Upload).
- **Netlify Drop:** Drag & drop the folder onto `app.netlify.com/drop`.
- **GitHub Pages:** Push the files to a repo and enable **Settings → Pages → Deploy from branch**.

After deploying, open your link on your phone once:
- **iPhone (Safari):** Tap **Share → Add to Home Screen**.
- **Android (Chrome):** Tap **⋮ → Install app** (or **Add to Home screen**).

Once installed, the app launches offline and your spending data stays strictly local on your phone. Remember to use **Settings → Save Backup** periodically if you ever switch phones or clear browser data.

## Files

- `index.html`, `manifest.webmanifest`, `sw.js` — PWA shell & offline service worker (`lune-v6`)
- `css/styles.css` — Cozy fantasy tavern dark-mode design system
- `js/icons.js` — Multi-color storybook SVG icons & starter categories/charms
- `js/format.js` — IDR formatting & local-timezone date helpers
- `js/analytics.js` — Cycle math, pace, averages, trends & recurring detection
- `js/db.js` — IndexedDB local storage, atomic backup/restore & safe category deletion
- `js/export.js` — UTF-8 BOM CSV export & JSON backup validation
- `js/ui.js` — View & dialog renderers
- `js/app.js` — State, numpad, keyboard support, undo toast & events
- `icons/` — App icons (`180`, `192`, `512`, maskable `512`, SVG favicon & tavern fox art)
