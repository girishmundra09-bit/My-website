# Mundra

## Publish the storefront

From the project root with Node.js 22+, run **node test.mjs**. This builds dist and runs smoke tests with simulated React hooks, storage and network responses. No npm installation is required. Use **node build.mjs** for a build alone. Keep dist exclusively for generated files. The build removes obsolete fingerprinted assets.

Deploy only the contents of dist at the domain root. Netlify supports the included _headers and _redirects files. Enable HTTPS and verify headers on the published site. Other static hosts should configure equivalent headers and rewrite /api/products to /products.json. The storefront reads /products.json directly in production.

Before launch verify prices, pack sizes, product imagery and mundraflavours@gmail.com. Check search, bag quantities and the email draft on mobile and desktop. Email opens the customer's mail client. There is no server-side order submission, payment or inventory management.

## Local development

Install JDK 21 and double-click Start.cmd or run java backend/Mundra.java. Open http://127.0.0.1:18765/ and stop with Ctrl+C. This loopback server reads backend/products.json on each request. Edit frontend/app.js and frontend/style.css for UI changes. Rebuild and redeploy after edits.

Catalogue entries require unique names, positive integer rupee prices and gram weights, a Whole or Ground type, a note and a CSS background position. Bag quantities are limited to 999 per product and persist only when browser storage is available.

## Vercel

Import the source repository with Root Directory set to ./ and Framework Preset Other. Clear custom build and output overrides. The root vercel.json runs node build.mjs and publishes dist. Deploy the commit containing vercel.json, build.mjs, frontend and backend/products.json. Check /, /products.json and /api/products on the new deployment URL. If only the old URL fails, check the production domain assignment.
