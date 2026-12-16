# Nexova result calculator

Landing page and calculator for Nexova Autopilot, by Lean X Digital. A merchant picks what they sell, enters their price and cost, and sees what they keep from each order. Malay by default, English with the switch or `?lang=en`.

Plain HTML, CSS and JavaScript with nothing to install. A small script saves the default text into each page for search engines.

## Run it

```
python tools/build.py serve
```

Then open http://127.0.0.1:8743.

## Pages

| Address | Package |
|---|---|
| `/` | Introduces the three packages |
| `/rm1500` | RM1,500 |
| `/rm3000` | RM3,000 |
| `/rm6000` | RM6,000 |

All four share the same scripts, so one change to a price updates every page. On the home page the merchant switches between packages in the calculator. A package page shows one package, with the product sales for every product, who it suits, and the other packages. Its size comes from `data-package` on the `<html>` tag. The conditions behind the promise are the second question in the FAQ, linked from the top of every page.

## How the pages sell

Each page opens with the result: what the merchant pays and the product sales Nexova promises, for the product and price they picked. If sales fall short, Nexova adds its own ad budget until the promised amount is reached. The headline, package cards and product list round sales down to the nearest RM100. The calculator shows exact figures, with the full working one click away.

## After any change

```
python tools/build.py
```

This saves the default text (Malay, tudung example) into each page, and rebuilds the titles, descriptions, link preview images and `sitemap.xml`. Visitors always see live figures from the scripts. Without this step, search engines and link previews keep the old ones.

When the site gets its own domain, change `SITE` in `tools/build.py` and the address in `robots.txt`, then build.

## Change it

| To change | Edit |
|---|---|
| Prices, budget, example costs, WhatsApp number | `js/prices.js` |
| Wording and public evidence, both languages | `js/copy.js` |
| The sums | `js/calc.js` |
| Page behaviour | `js/app.js` |
| Look | `css/style.css` |

## Links for ads

Open a page on the right product with its id from `js/prices.js`:

`/rm6000?produk=skincare&utm_source=fb&utm_campaign=skincare-dec&utm_content=video1`

The product sets the headline, calculator and WhatsApp message. The `utm` values are added to the end of the WhatsApp message as `Ref: fb / skincare-dec / video1`, so each chat shows which ad it came from. Add `lang=en` for English.

## Deploy on Vercel

1. Import this repository in Vercel.
2. Set the framework preset to **Other**. Leave the build command and output directory empty.
3. Deploy, then add the domain.

`vercel.json` sets the security headers. Adding analytics or a pixel means allowing its address in the `Content-Security-Policy` line there, or the browser will block it.

## Keep out of this repository

It is public. Ad-cost targets, margins, client results and pricing workbooks stay out. `.gitignore` blocks spreadsheets and the `internal/` folder.
