# The Weekend Brunch

A weekend-only cloud kitchen storefront built with React, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide and React Router. It includes 41 illustrative menu items and a complete frontend demo from menu selection to order confirmation.

## Run locally

Use Node.js 22.12 or later with npm.

```sh
npm install
npm run dev
```

Open the local URL shown by Vite. For a production build and local preview:

```sh
npm run build
npm run preview
```

The build is in `dist/`. On a static host, rewrite unknown paths to `index.html` so links such as `/menu?special=1` and `/booking` can be opened directly.

## Edit the storefront

| Change | File |
| --- | --- |
| Business identity, operating copy, palette, minimum order, contact details, delivery fee, PINs and feature flags | `src/config/brand.ts` |
| Food names, INR prices, descriptions, options, dietary and allergen information, availability, images and specials | `src/data/menu.ts` |
| Booking slots, full-slot rules and percentage coupons | `src/data/ordering.ts` |
| Food images and SVG fallback | `public/images/` and `public/illustrations/` |
| Favicon and reusable SVG brand mark | `public/favicon.svg` |
| Page titles and descriptions | `src/App.tsx` and `index.html` |

Each menu row defines the name, integer base price, description, optional popular or special flag, and optional vegetarian value. The group supplies default portion, allergens, image and add-ons. Override those fields on the item as needed. The menu item ID is currently derived from its name. Keep IDs stable when renaming items on an existing site so that saved cart lines still resolve. Keep the Pizza and Pasta category keys wired into the combined homepage filter.

The local photographs are AI-generated serving suggestions. Several dishes share a category photo. To replace a photo, add an optimised local image under `public/images/` and set that menu item's `image` path. Confirm actual recipes and allergen information before publishing. Typography is served locally via Fontsource. The font licenses are in `public/licenses/`.

For WhatsApp, set the business number with country code in the brand configuration. An empty number shows the demo message. Configuring the number enables a pre-filled draft on customer click. Customers can review and send the draft in WhatsApp.

## Try the demo

- Add a waffle with maple syrup and a cooking note. Add the same waffle plain to see the separate cart lines.
- Use `WEEKEND10` for 10% off the food subtotal or `BRUNCH15` for 15%. The default minimum food subtotal is ₹149.
- Use `110001` for an eligible delivery PIN or choose self pickup. The delivery charge is ₹39. Booking shows the next two bookable weekend dates in India Standard Time, with Saturday 11 AM and Sunday noon marked fully booked in the demo.
- At checkout, choose cash or UPI Demo and place a demo order. Cart items and cooking notes are saved locally. Booking, coupon and confirmation live in page memory. Use sample customer data and keep personal information out of cooking notes.

## Testing

```sh
npm test
npx playwright install chromium
npm run test:e2e
```

To use an installed Chromium-based browser, set `BRUNCH_BROWSER_PATH` to its executable. Playwright starts Vite on port 5173 if the app is not already running. Set `BRUNCH_TEST_URL` to an existing preview server URL to test the built site.

Unit tests cover menu filtering, canonical customisations, separate cart lines, pricing, coupon rounding, delivery and pickup, PIN coverage and timezone-aware slot rules. Browser tests cover 375, 768, 1024 and 1440 px layouts, category navigation, cart persistence and quantity changes, invalid PIN handling, required checkout fields and demo confirmation.

The clean npm install and production build completed successfully. All 7 Vitest tests and all 7 Playwright tests passed. The final browser run used headless Microsoft Edge against the production preview.

## Demo scope

Availability, delivery coverage, prices, food imagery and payment preferences are illustrative. Orders stay in the browser. Contact and social details are configurable and start empty. The site uses a local menu and has no runtime API dependency.
