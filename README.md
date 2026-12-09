# EventoBhai — Admin Panel

React 19 + Vite SPA for operations: orders, vendors, CMS, finance, reports.

## Stack

- React 19 + TypeScript + Vite 8
- React Router 7 (protected routes)
- Plain CSS design system (`src/styles.css`) — brand green `#1B5E20` + orange `#F57C00`
- Fetch client with bearer token + 401 auto-logout (`src/lib/api.ts`)

## Setup

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc + vite build (verified)
```

| Env | Default |
| --- | --- |
| `VITE_API_URL` | `http://localhost:5000/api/v1` |

## Login

Admin: **9999999999 / Admin@123** (also accepts `subadmin` role accounts).

## Screens

- **Dashboard** — GMV, revenue, orders, vendors, complaints, recent orders, top vendors
- **Orders** — filter/search, detail modal, cancel & refund
- **Products / Categories** — CRUD against admin catalog APIs
- **Customers / Vendors** — lists, vendor detail, verify, assign delivery partner
- **CMS** — pages (title/slug/HTML/SEO/publish), header/footer menus, site settings
- **Growth** — coupons, campaigns, notification templates + recent notifications
- **Finance** — overview, payments, settlements (create period payout, mark paid), refunds
- **Reports** — vendor sales, category demand, area demand, settlement, performance
- **Complaints** — status workflow with admin remarks
- **Sub-Admins** — create team accounts

## Project layout

```
src/
  lib/api.ts          # token + request helpers
  app-context.tsx     # auth, toast
  components/         # Layout (sidebar), ui (Stat, Modal, Table…)
  pages/              # one file per screen
  styles.css          # design system
```
