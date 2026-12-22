# Herbpearls Remedies: online store

E-commerce site for **Herbpearls Remedies** and its product brands, starting with **Dard Kash** Ayurvedic pain relief & body massage oil.

Customers can browse, add to cart, check out with cash on delivery or Razorpay (UPI, cards, netbanking), and track their order. Staff manage orders, products, prices, stock and contact messages in `/admin`.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components, Partial Prefetching), React 19, TypeScript |
| Styling | Tailwind CSS 4, with design tokens taken from the brand guidelines (`src/app/globals.css`) |
| Data | Prisma 7 ORM. SQLite locally; switch to Postgres for production (see below) |
| Cart | Zustand, persisted in `localStorage` |
| Validation | Zod 4, one schema shared by the client and the server |
| Payments | Razorpay Checkout, with server-side signature checks and a webhook backstop |
| Admin auth | Password plus a signed httpOnly JWT cookie (`jose`) |
| Icons | Lucide |

## Getting started

```bash
npm install                 # also generates the Prisma client
cp .env.example .env        # then fill in the values
npm run db:migrate          # creates dev.db and applies migrations
npm run db:seed             # loads brands and products from prisma/catalog.ts
npm run dev                 # http://localhost:3000
```

The admin panel is at **/admin**. Sign in with `ADMIN_PASSWORD` from `.env`.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` / `typecheck` | ESLint / `tsc --noEmit` |
| `npm run db:migrate` | Creates and applies a migration after editing `prisma/schema.prisma` |
| `npm run db:seed` | Upserts the catalogue. Safe to re-run, and never touches orders |
| `npm run db:studio` | Opens Prisma Studio, a GUI for the database |
| `npm run db:reset` | Drops and recreates the database, then re-seeds. **Deletes orders** |

## Before launch: placeholders to replace

Everything below is marked in the code with `⚠ PLACEHOLDER` or `TODO`.

1. **Product data** (`prisma/catalog.ts`): pack sizes, prices, MRP, stock, SKUs and the **ingredient list** are not from the client. Update them from the product guidelines, then run `npm run db:seed`, or edit them in `/admin/products`.
2. **Product photos**: there are none yet, so the store shows an illustrated bottle. Put photos in `public/products/` and list their paths in the product's *Images* field in admin.
3. **Business details** (`src/lib/site.ts`): support email, phone, WhatsApp, address, GSTIN and social links. Empty values are hidden on the site.
4. **Commerce rules** (`src/lib/site.ts`): the free-shipping threshold (₹499), the flat shipping fee (₹49) and whether COD is enabled.
5. **Policies** (`src/lib/policies.ts`): shipping, returns, privacy and terms are drafts with sensible defaults (for example a 7-day return window for unopened items). The client must confirm them. Razorpay requires these pages to be live.
6. **Favicon**: the brand guidelines don't define one, and they say not to split the symbol from the wordmark. `src/app/icon.png` is the full logo on a square. Ask the designer for an approved favicon.

## Brand rules implemented

From the Herbpearls Remedies and Dard Kash brand guideline PDFs:

- **Logos** (`public/brand/`) are the original vector artwork, exported to transparent PNGs without redrawing, recolouring or effects. `src/components/brand/logo.tsx` enforces the minimum digital widths (Herbpearls 200px, Dard Kash 180px). Callers keep clear space of ¼ of the logo height.
- **Placement**: the full-colour logo goes on white, and the reversed white logo only on the sampled brand blue (`#0099C1`), with no panel. That's why the header logo sits in its own row and the footer has a brand-blue band.
- **Colour**: about 70% white, 20% blue, 7% deep blue, 3% orange, with Deep Ink (`#153A49`) for text. Orange is used only for small highlights.
- **Type**: Ubuntu. Light for headlines, Medium for subheads, Regular for body text, with 1.4× line spacing or more.
- **Accessibility**: the brand blues are below 4.5:1 contrast on white, so they are used only for large headings and graphics. One darker step of the same hue, `brand-strong` (`#0A6E99`, 5.7:1), is used for links and small labels. On brand blue, only large text is used. Contrast figures are in the comments in `globals.css`.

The UI/UX Pro Max skill guided accessibility (focus rings, touch targets of 44px or more, reduced motion, labelled forms with inline errors) and layout patterns. Its default palette suggestions were overridden by the brand guidelines.

## How it works

```
src/
  app/(store)/        storefront: home, shop, products/[slug], cart, checkout,
                      order/[orderNumber], track, about, contact, policies/[slug]
  app/admin/          login + (panel)/ dashboard, orders, products, messages
  app/api/razorpay/   webhook
  components/         ui/, brand/, cart/, product/, layout/, order/, admin/
  lib/                db, catalog (cached reads), orders, razorpay, auth, site config
  store/cart.ts       client cart
  proxy.ts            optimistic /admin redirect (Next 16's renamed middleware)
prisma/               schema, migrations, catalogue seed
```

- **Caching.** Catalogue reads use `'use cache'` with the `catalog` tag, so storefront pages are prerendered. Admin edits and orders call `updateTag('catalog')`, so price and stock changes appear immediately. Order, tracking and admin pages stream fresh data inside `<Suspense>`.
- **Prices are never trusted from the browser.** `placeOrder` re-reads every price and stock level from the database, merges duplicate lines and computes shipping and totals on the server.
- **Stock.** COD orders take stock when placed. Online orders take it when payment is confirmed. Each decrement is conditional (`stock >= qty`) inside a transaction, so two simultaneous orders can't oversell. Cancelling an order in admin returns its stock.
- **Razorpay flow.** The server creates a Razorpay order, then the browser opens Checkout. `verifyPayment` checks the HMAC signature, then marks the order paid. The webhook (`payment.captured` / `order.paid`) does the same if the customer closes the tab first. Confirmation is idempotent.
- **Privacy.** The confirmation page shows only first name, city and pincode. Tracking needs the order number *and* the phone number used at checkout.
- **Admin.** Every admin page and server action calls `requireAdmin()`. The proxy redirect is only a fast path.

### Enabling Razorpay

1. In the Razorpay Dashboard (Test Mode), create API keys and set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
2. Add a webhook to `https://<domain>/api/razorpay/webhook` with the events `payment.captured` and `order.paid`, and set `RAZORPAY_WEBHOOK_SECRET`.
3. Rebuild. The checkout page reads the keys at build time, and the "Pay online" option appears once they're set.

Test card: `4111 1111 1111 1111`, any future expiry, any CVV. Test UPI: `success@razorpay`.

## Deploying

SQLite suits local work and a single server. For Vercel or any serverless host, use Postgres (Neon, Supabase or similar):

1. `npm i @prisma/adapter-pg pg`
2. In `prisma/schema.prisma`, set `provider = "postgresql"`. In `src/lib/db.ts` and `prisma/seed.ts`, replace `PrismaBetterSqlite3` with `PrismaPg({ connectionString })`.
3. Delete `prisma/migrations`, run `npm run db:migrate -- --name init` against the Postgres `DATABASE_URL`, then `npm run db:seed`.
4. Set every variable from `.env.example` on the host. In production, run `npm run db:deploy` before `npm start`.

Also before launch: rate-limit `/admin/login` and the contact form at the edge or CDN, and set up order emails and SMS (not built yet; `confirmPaidOrder` and `placeOrder` are the hooks).
