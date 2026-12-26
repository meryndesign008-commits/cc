# SankoBridge

A two-way Ghana ⇄ United Kingdom shopping frontend, built with React Native, TypeScript, Expo Router and an asynchronous, device-local marketplace adapter. The responsive web storefront and native apps share their screens and commerce logic. Payments, sellers, tracking, social providers, OTP and currencies are **simulated**. This is not a live financial or fulfilment service.

## Run

Install dependencies with `npm ci --legacy-peer-deps`. Use `npm start` for the Expo development menu, or `npm run ios`, `npm run android` and `npm run web` for individual platforms. Use a development build with the matching Expo SDK and native modules for device testing. This project uses the workspace-provided Expo 57 SDK; packages are pinned in the lockfile.

- `npm run typecheck` — strict TypeScript
- `npm run lint` — TypeScript-aware ESLint, including explicit-any checks
- `npm test` — Jest commerce, service integration and React Native Testing Library form tests
- `npm run build` — `expo export --platform all`

The static web entry is `dist/index.html`. Serve unknown application routes through this file; `vercel.json` provides the SPA rewrite. The iOS/Android exports are JS and asset bundles, not signed app-store binaries.

## Try the marketplace

Browse as a guest. Tap a heart to save a find or open its product page to choose an edition, quantity and purchase action. Visit the location selector to change delivery country. Use **Account → Shopping preferences** for a currency override or dark/system appearance. The demo deliberately opens directly into the storefront rather than blocking guest browsing with onboarding.

**Demo sign-in:** `ama@sankobridge.demo` / `BridgeDemo26`. Choose **Sign in with demo account** for one-tap access. New shoppers can also register a test account, or use a clearly marked mock Apple/Google identity. The recovery flow shows mock OTP `246810`; no message leaves the device. The demo account has addresses and tracked orders at several stages. Guest cart lines and wishes merge when signing in.

**Coupons**: `BRIDGE10` gives 10% off a merchandise subtotal of GH₵100 or more; `WELCOME15` gives 15% off GH₵350 or more. `HOLIDAY20` is expired. Minimums are converted into the display currency. Discounts on product cards are already included in the displayed unit price. Coupon savings are applied separately.

**Developer menu:** Account → Developer controls, available only in `__DEV__`. Toggle offline and forced network errors, fail the next payment, advance shipments, or reset the local database. Reset requires confirmation. Failed payments leave the selected items intact. Retry uses the same intent key. The menu never triggers real payments or network activity.

## Architecture

- `app/`: Expo Router route entries only. Shared, responsive header and navigation mount in the root layout.
- `src/types/`: domain models, command types, checkout contract and serialisable snapshots.
- `src/services/api/contract.ts`: typed marketplace service interface and error codes.
- `src/services/api/index.ts`: sole adapter composition point.
- `src/mocks/`: 84 seeded products, 10 categories, 14 independent sellers, 42 products per country; persistent database and paginated search/filter/sort implementation.
- `src/hooks/`: shared query controller, gated mutations, cache refreshes, optimistic cart/wishlist changes with rollback, route helpers and notifications.
- `src/store/`: Zustand preferences persisted in AsyncStorage. Query cache is not the source of truth for inventory or orders.
- `src/config/commerce.ts`: mock FX, parcel rates, duties, coupon thresholds, estimates, payment methods and tracking sequences.
- `src/utils/commerce.ts`: pure integer-minor-unit conversion, coupon validation, shipping quotes, totals and country-specific address schema.
- `src/features/`: storefront, filtered infinite listings, product pages, grouped cart, checkout, order tracking and account workflows. No screen imports a mock implementation.
- `src/components/`: shared product cards, address form, layout, imagery and UI primitives. Bundled product images remain available without a third-party image host.

TanStack Query coordinates snapshots and infinite catalog pages. FlashList renders product listing rows; FlatList manages home discovery sections. React Hook Form and Zod supply inline address validation. Native session tokens use SecureStore. Browsers use session storage for the token; account records persist independently, so signing in again restores them. AsyncStorage stores the demo database and preference namespace. Mock credentials use local test-only verifiers. Do not use real passwords in a local demo.

## Business rules and assumptions

- Destination address country, not nationality, determines the delivery route. The location selector is a delivery destination, not a country-of-origin filter.
- Local shipments support delivery or free pickup. They never accrue international freight or customs. International shipments aggregate weight per origin before calculating Air or Sea fees. Air is faster and more expensive.
- All source and converted amounts are integer minor units. Demo FX is £1 = GH₵16. Each order locks its currency, FX, calculated fees, duties and totals at placement.
- Estimated duty is computed on the pre-coupon merchandise value per international shipment. Coupon savings never reduce shipping. These are illustrative rates, not legal, customs or tax guidance.
- Orders revalidate selected stock, export eligibility, address, terms, coupon and payment-method compatibility. Placement is serialised and idempotent by intent key. No card number, CVV, banking credential or real transaction is requested or stored.
- Air, Sea, local delivery and pickup use distinct tracking timelines. Active orders advance when the app refreshes after the configured interval. Notifications are emitted for each crossed stage; no background push server is assumed.
- Unshipped orders can be cancelled and their inventory restored. Delivered orders support verified reviews and return requests. Refunds are not real money transfers. Seller and support conversations are local mock replies.
- Data is per installation, not multi-device synchronised. Mock database writes do not provide production multi-process transactions. Replacing the mock server is required before accepting real orders.

## Validation

The automated suite covers all four origin/destination routes, integer rounding, coupon validation, mixed-origin grouping, local zero duties, eligibility changes, address validation, stock checks, typed offline errors, guest merging, idempotent concurrent placement, simulated failure/retry, persisted order records and independent shipment notifications. A UI test covers invalid input → corrected address → successful submission. Browser checks use the exported web bundles with desktop and phone viewports, including sign-in during checkout, placement, tracking and reload persistence. Native compilation/export is verified separately from physical-device testing.

## Replacing the mock API

1. Implement `MarketplaceAPI` in a new transport adapter. Map typed server responses to the public `Product`, `Account`, `Order`, `Snapshot` and pagination models. Preserve stable IDs and minor-unit money semantics.
2. Replace the single adapter assignment in `src/services/api/index.ts`. Screens do not need mock-specific branches.
3. Implement backend authentication, secure sessions, authorisation and user-scoped data. Replace mock OTP/social verification with real provider flows. Never trust a client-supplied owner, role, fee or stock value.
4. Recalculate order quotes and validate addresses, eligibility, coupon validity and inventory on the server. Store a quote revision and return a price-change confirmation before charging a shopper. Enforce idempotency and stock reservations in durable database transactions.
5. Integrate a tokenising payment provider. Verify signed payment events on the backend; never accept client claims of payment. Use carrier events for shipment updates instead of the demo clock. Store uploaded images in authenticated object storage, enforce permissions and define retention rules.
6. Replace illustrative rates, catalogue rights and policies with merchant-approved information. Run the contract suite against the real adapter in staging and complete native accessibility, device, payment, privacy and operational reviews.

## Visual assets

The marketplace combines bundled Unsplash product photography with original cutout compositions, textile artwork and studio-style product illustrations. The app does not hotlink product pictures at runtime. DM Sans and Manrope are bundled through their Expo font packages; Feather provides the interface icon set. Product names, sellers, ratings and example customer details are demonstration content.
