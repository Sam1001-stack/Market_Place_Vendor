# Vendor Portal

Production-ready multi-vendor marketplace seller dashboard for **Nordic Craft Co**.

Built to the quality bar of Amazon Seller Central, Shopify Admin, Stripe Dashboard, and Vercel Dashboard.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 + shadcn/ui + Radix UI
- TanStack Query + TanStack Table
- Zustand, React Hook Form, Zod
- Recharts, Framer Motion, Lucide React

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Route | Purpose |
|-------|---------|
| `/login` | Vendor login (any email/password) |
| `/register` | Store registration |
| `/verify-email` | Email verification |
| `/otp` | OTP (`123456`) |
| `/forgot-password` | Password reset |
| `/` | Executive dashboard |
| `/products` | Product catalog |
| `/products/create` | 5-step create wizard |
| `/inventory` | Stock management |
| `/orders` | Order list |
| `/orders/[id]` | Order detail + timeline |
| `/shipping` | Shipments & tracking |
| `/customers` | Customer list |
| `/discounts` | Discount campaigns |
| `/coupons` | Coupon codes |
| `/reports` | Sales reports |
| `/analytics` | Analytics |
| `/earnings` | Settlements & payouts |
| `/settings` | Store & business settings |

## Architecture

```
src/
  app/(auth)/          Auth routes
  app/(dashboard)/     Protected dashboard routes
  components/ui/       Design system primitives
  components/layout/   Sidebar, top nav, shell
  components/shared/   KPI cards, tables, badges
  features/            Feature modules
  lib/api/             API client + vendor services (mock → REST ready)
  data/                Mock datasets
  stores/              Zustand (auth, UI)
  types/               Shared TypeScript types
  providers/           Theme, Query, Toaster
```

## Connecting a real API

Set `NEXT_PUBLIC_API_URL` and swap mock returns in `src/lib/api/vendor.ts` for `api.get/post/...` calls from `src/lib/api/client.ts`.

## Scripts

```bash
npm run dev      # development (Turbopack)
npm run build    # production build
npm run start    # serve production build
npm run lint     # ESLint
```

## Theming

Light and dark mode via `next-themes` (system default). Toggle from the top navigation.
