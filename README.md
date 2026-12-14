# RocksCart Website + Super Admin / Rider Portal

Separate, self-hostable TypeScript + React project. The public single-page website is `/`; staff sign-in and management are under `/admin`. It does not replace or modify the grocery UI reference. It uses the existing **RocksCart-Backend-API-v2.zip** (v1.1) HTTP API; no backend or database is bundled here.

## Run

Node.js 22+ with npm. Dependencies are locked in `package-lock.json`.

```sh
npm ci
cp .env.example .env
npm run dev
```

Set `VITE_API_URL` to your backend origin (without `/v1`). Set the backend's `CORS_ORIGINS` to the website origin, for example `http://localhost:5173` locally. The default website address is `http://localhost:5173`.

Create your first Super Admin using the backend's documented `create-admin` command; there is **no built-in username/password**. Riders are created through Staff & riders. The sign-in screen has Super Admin and Rider tabs; access is always decided by the account's actual backend roles, not the selected tab.

## App-store buttons

Set `VITE_GOOGLE_PLAY_URL` and `VITE_APP_STORE_URL` to the real published app listing URLs, then rebuild. While unset, badges honestly say “Coming soon” and do not send users to unrelated apps. All `VITE_` values are public: never put keys, passwords or tokens in them.

## Build and host

```sh
npm test
npm run build
```

Upload the resulting `dist/` to any static host. Configure a fallback to `index.html` for non-file paths, including `/admin/orders/<id>`. An Nginx example is provided in `deploy/nginx.conf`; a Netlify-compatible `_redirects` and Vercel configuration are included. Use HTTPS for both website and API. Asset files should not fall back to HTML. Nginx/Docker/Vercel deployment have not been exercised in this sandbox.

## Screens

- Website: brand, fresh aisles, app screenshots, Android/iPhone badges and staff sign-in link.
- Super Admin: overview; orders (assign, pack, dispatch, delivery photo, cancel); products (details, category moves, pack prices, images, active state, stock limit); stock adjustments and alerts; categories/sub-categories; “More types” groups; coupons; picture/video banners; delivery terms; riders and staff access; customer addresses/orders; chat-answer management and test; published/draft pages; support/search settings; sales report + CSV; refunds; history; notifications.
- Rider: assigned active/delivered orders only, call customer, map, cash amount, out-for-delivery update, mandatory delivery photo and note, private photo view, notifications.

## Security and behaviour

- Server owns all business data. Session tokens live in `sessionStorage` for this tab; they are cleared on sign-out. Concurrent expired requests share one refresh operation. Reload restores the tab's session; closing the tab signs the browser out locally.
- Backend role checks remain authoritative. Delivery proofs are fetched as private authenticated blobs, never public URLs.
- Destructive actions require confirmation. Used products, pack sizes and coupons are protected by the backend; switch them off rather than deleting history.
- Money is paise in the API and rupees on forms; stock is grams/millilitres/pieces in the API and kg/L/pcs on forms. Adjustment retries reuse an idempotency key until input changes.
- Refund settlement records a refund already paid by your business; it does not send money through a gateway.
- First/additional Super Admin account provisioning, hosting, provider credentials and app-store publishing remain deployment tasks. The backend currently permits creating riders from the portal, not creating additional Super Admins. SMS, WhatsApp, push and payment gateways are configured through the backend, never this website.
- The homepage's brand and download links are build-time configuration; the catalogue/content/operations screens use the API dynamically. No real provider messages or payments were tested.

## Verification completed

- Production compilation succeeded and 12 focused tests passed.
- Real existing backend API + PostgreSQL 17: sign-in/wrong-password; category and sub-category creation; product + image + ₹29 pack; inventory correction to 1 piece and limit 2 alert; alert acknowledgment; rider account; customer order; assignment and packing; rider isolation; out-for-delivery; mandatory photo; delivered state and Super Admin private photo view.
- API read-back confirmed delivery terms, coupons, published page creation/edit, banner upload/edit, chat response, variety-group membership and support/search settings. CSV export and sign-out worked.
- Screen layouts checked at 320px, 390px and 1280px with no sideways overflow or page errors. No real Android/iPhone hardware or deployed host was tested.

## Live sites

- www.rockscart.com: the one-page company website (edit `src/website/content.ts`)
- admin.rockscart.com: the staff portal (served at the root of that domain)

Vercel deploys every push to `main`.
