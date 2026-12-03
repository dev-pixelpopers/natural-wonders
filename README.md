# Natural Wunderz website

The Natural Wunderz website (Next.js 16, React 19, Tailwind CSS 4, GSAP) and its CMS (`backend/`, Laravel 12 + Filament 5).

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in what you need (all optional)
npm run dev                  # http://localhost:3000
```

Without `CMS_API_URL` the site shows its built-in content (`src/content/defaults.ts`, `src/data/*`), so it runs on its own.

## The CMS

Everything on the site is managed from the CMS in [`backend/`](backend/README.md): every page's copy and SEO, brands, categories, products, reviews, contact-form inquiries, menus, redirects, tracking scripts, analytics IDs, Instagram and email settings.

```bash
cd backend && composer install && cp .env.example .env && php artisan key:generate
php artisan migrate --seed && php artisan storage:link && php artisan serve   # http://127.0.0.1:8000/admin
```

Then set `CMS_API_URL=http://127.0.0.1:8000` and `REVALIDATE_SECRET` in `.env.local`, and the same secret plus `http://localhost:3000/api/revalidate` in the CMS under Site settings → Frontend. Full guide: [backend/README.md](backend/README.md).

## How the site reads its content

| File | |
|---|---|
| `src/lib/cms.ts` | Fetches from the CMS API (cached, tagged `cms`; falls back when the CMS is down). |
| `src/lib/content.ts` | Getters every page uses: `getPage`, `getShared`, `getBrands`, `getCategories`, `getProducts`, `getTestimonials`, `getSite`, `getNavigation`, `pageMetadata`… CMS values over the built-in ones. |
| `src/content/defaults.ts` | The built-in copy of every page section (also what the CMS is seeded from). |
| `src/proxy.ts` | Redirects managed in the CMS (SEO → Redirects). |
| `src/app/api/revalidate` | Called by the CMS after each save so changes show straight away. |
| `src/app/api/contact` | The contact form: saved in the CMS (Inbox → Inquiries); emailed with the `GMAIL_*` settings if the CMS is unreachable. |
| `src/components/consent/ConsentScripts.tsx`, `src/components/layout/CustomCode.tsx` | Analytics IDs and SEO → Scripts & tags from the CMS, behind the cookie banner. |
| `src/app/sitemap.ts`, `src/app/robots.ts` | Generated from the CMS (switched-off and noindex pages are left out). |

## Deploying

Vercel (or any Node host) for the site, with `CMS_API_URL` and `REVALIDATE_SECRET` set; any PHP 8.2+ host for `backend/` (see its README). `backend/` is excluded from the Vercel upload by `.vercelignore`.
