# Nexova result calculator

Landing page and calculator for Nexova Autopilot, by Lean X Digital. A merchant picks what they sell, enters their price and cost, and sees what they keep from each order. Malay by default, English with the switch or `?lang=en`.

Plain HTML, CSS and JavaScript. There is nothing to install or build.

## Run it

Open `index.html` in a browser.

## Pages

| Address | Package |
|---|---|
| `/` | Introduces the three packages |
| `/rm1500` | RM1,500 |
| `/rm3000` | RM3,000 |
| `/rm6000` | RM6,000 |

All four share the same scripts, so one change to a price updates every page. On the home page the merchant switches between packages in the calculator. A package page shows one package, with the target orders and sales for every product, who it suits, and the other packages. Its size comes from `data-package` on the `<html>` tag. The three files differ only in that number, the title, the descriptions, the opening text and which menu item is marked as the current page.

## Change it

| To change | Edit |
|---|---|
| Prices, budget, example costs, WhatsApp number | `js/prices.js` |
| Wording and public evidence, both languages | `js/copy.js` |
| The sums | `js/calc.js` |
| Page behaviour | `js/app.js` |
| Look | `css/style.css` |

Link straight to a business with its id from `js/prices.js`, for example `/#skincare` or `/?lang=en#skincare`.

## Deploy on Vercel

1. Import this repository in Vercel.
2. Set the framework preset to **Other**. Leave the build command and output directory empty.
3. Deploy, then add the domain.

`vercel.json` sets the security headers. Adding analytics or a pixel means allowing its address in the `Content-Security-Policy` line there, or the browser will block it.

## Keep out of this repository

It is public. Ad-cost targets, margins, client results and pricing workbooks stay out. `.gitignore` blocks spreadsheets and the `internal/` folder.
