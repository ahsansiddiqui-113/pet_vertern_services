# PawCare

At-home pet grooming and pet food delivery. Customers book from the landing page in under a minute (no signup, English or Urdu); you manage requests at `/admin`.

**Stack:** Next.js 16 (App Router) · Tailwind CSS v4 · shadcn-style UI · PostgreSQL + Drizzle ORM · three.js (animated 3D dogs)

## Run locally

```powershell
npm install
copy .env.example .env.local   # then edit ADMIN_SECRET and the WhatsApp number
npm run dev
```

With `DATABASE_URL` empty, an embedded Postgres (PGlite) is created in `./.pglite`. It is upgraded to the latest tables automatically on start, so **restart `npm run dev` after pulling schema or `.env.local` changes**.

## Deploy (Vercel + Neon, about 10 minutes)

1. Create a free Postgres database on [Neon](https://neon.tech) (or Supabase) and copy its connection string.
2. Push the tables once from your machine: `$env:DATABASE_URL="<connection string>"; npm run db:push`
3. Import the repo on [Vercel](https://vercel.com) and add these environment variables:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon / Supabase connection string (required in production) |
| `ADMIN_SECRET` | Long random password for `/admin` (required) |
| `NEXT_PUBLIC_SITE_URL` | Your public address, e.g. `https://pawcare.pk` (sitemap, Google, social previews) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Business WhatsApp, digits with country code, e.g. `923345440774` |
| `DEFAULT_COUNTRY_CODE` | `92` — turns `0300…` into `92300…` for WhatsApp links |
| `BUSINESS_TZ` | `Asia/Karachi` — used for "today's visits" |
| `RESEND_API_KEY`, `NOTIFY_EMAIL_TO`, `NOTIFY_EMAIL_FROM` | Email alerts for new bookings (optional) |
| `BOOKING_WEBHOOK_URL` | Slack / Discord / Zapier / n8n alert (optional) |
| `PROMO_CODES` | e.g. `WELCOME10:10,EID15:15` (code:percent off services). Empty hides the promo box |

4. After deploying, open `/admin` and press **Send test alert** to check your email/webhook setup.
5. Submit your sitemap (`/sitemap.xml`) in Google Search Console.

## What you edit

| What | Where |
| --- | --- |
| Services, prices, pet-size pricing | `src/lib/catalog.ts` (price table, form and city pages all follow it) |
| English + Urdu text | `src/lib/i18n.ts` |
| **Real customer reviews** (star rating appears automatically) | `src/lib/reviews.ts` |
| **Real before/after photos** (put images in `public/gallery/`) | `src/lib/gallery.ts` |
| Cities, areas, visit fees | `/admin` → Service areas (each city gets a page at `/grooming/<city>`) |
| Privacy policy / terms | `src/app/privacy/page.tsx`, `src/app/terms/page.tsx` — **have a lawyer review these** and check the cancellation wording matches your policy |

## Features

- Booking form with live pricing, promo codes, saved customer details (browser only) and WhatsApp confirmation
- Booking status page (`/status`): needs both reference code and phone number
- `/admin`: filters (city/area, status, today), paid marker, CSV export, rebook-reminder WhatsApp links, test alerts, area management
- SEO: per-city pages, sitemap, robots, social preview image, structured data
- Urdu / English toggle with right-to-left layout

Totals and promo discounts are recomputed on the server from the catalog, so the browser can't change prices. Food and supplies are priced on confirmation and are not part of the estimate.
