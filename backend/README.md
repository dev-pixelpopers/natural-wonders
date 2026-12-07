# Natural Wunderz CMS

The content backend for the Natural Wunderz website: a **Laravel 12 + Filament 5**
admin panel and a public JSON API that the Next.js site (the repository root)
reads from. This server hosts only the CMS and its API; the website itself
stays on Vercel (or wherever the Next.js app runs).

The site never depends on it: without `CMS_API_URL`, or whenever the CMS can't
be reached, every page renders its built-in content.

## Setup (local)

Needs PHP 8.2+ and Composer.

```bash
cd backend
composer install
cp .env.example .env        # then set APP_URL, FRONTEND_URL and the ADMIN_* account
php artisan key:generate
php artisan migrate --seed  # creates the tables, the admin user and all of the site's current content
php artisan storage:link    # serves uploaded images from /storage
php artisan serve           # http://127.0.0.1:8000 → /admin
```

Sign in at `/admin` with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`
(default `admin@naturalwunderz.com` / `ChangeMe123!`). Change the password under
your name (top right) → Profile after the first login.

Then point the website at it, in the repository root's `.env.local`:

```bash
CMS_API_URL=http://127.0.0.1:8000
REVALIDATE_SECRET=any-long-random-string
```

…and in the CMS, **Site settings → Frontend**: Revalidation URL
`http://localhost:3000/api/revalidate` and the same shared secret. Every save
then shows on the website straight away.

## Where everything is edited

| Admin | What it controls on the website |
|---|---|
| **Inbox → Inquiries** | Every contact-form message, with status (New → Contacted → Won…), internal notes, reply-by-email and CSV export. New ones show as a badge. |
| **Content → Pages** | Every page: its **Page & SEO** tab (meta title, description, share image, robots/noindex, menu switches, published on/off) and one tab per section — every heading, intro, list and button text. A section can be switched off. |
| Pages → **Shared sections** | Blocks used on several pages: contact panel, contact form (labels, success message and the *Area of interest* choices), “Why work with us” pillars, retail reach (store count, retailer logos), capabilities, process steps, stats, FAQ, reviews heading, Instagram heading/handle, header menu panel and the 404 page. |
| **Content → Brands** | Brand cards (home page and /brands), and each brand’s page: tagline, intro, story, categories, highlights, gallery, hero photo, SEO. New brands get a page at `/brands/{address}`. |
| **Content → Categories** | Category cards and pages, product types on /products, the category spotlight and SEO. |
| **Content → Products** | The catalogue on category pages (brand, category, line, scent, size, highlights, photo, featured). |
| **Content → Reviews** | The “What people are saying” slider. |
| **SEO → Redirects** | 301 / 302 / 410 rules for old addresses (with “Add many” and CSV export). Applied by the website’s `src/proxy.ts` within a minute. |
| **SEO → Scripts & tags** | Any snippet (Hotjar, Clarity, LinkedIn Insight, chat widgets, verification tags, JSON-LD) on every page or one page, in the head or end of body — and whether it waits for **analytics** or **marketing** cookie consent. |
| **Settings → Site settings** | SEO defaults and favicon, Google/Bing verification, company details and copyright, social links, analytics IDs (GA4, GTM, Google Ads, Meta Pixel, TikTok Pixel — all behind the cookie banner), email (SMTP, who gets inquiries, auto-reply to the visitor, test email), Instagram token, frontend connection. |
| **Settings → Navigation** | Header menu, the two footer columns and the legal links. |

Section forms are generated from each section’s content (see
`app/Filament/Support/ContentForm.php`), so they always have exactly the
fields the website uses. Media fields take a site path (`/assets/images/…`) or
a full URL; the upload button stores a new file on this server and fills in
its address.

A title’s line breaks are typed as new lines. In templates, `{brand}`,
`{category}` and `{category_lower}` are filled in; on the Contact cards
`{email}`, `{phone}` and `{location}` come from Site settings → Company.

The “Why work with us” fan is designed for five pillars, and the capability
slider for its current number of slides; you can change their text and icons
freely.

## Search engines (indexing, robots.txt, verification)

Everything about search engines is in **Site settings → Search engines**:

- **Let search engines index the website**: the one switch. Off: `/robots.txt` keeps every crawler
  out and every page carries `noindex`. On: pages can be indexed and robots.txt lists the sitemap.
  New installs start with it off.
- **robots.txt**: paths to keep crawlers out of (default `/api/`), a switch to keep AI *training*
  crawlers out (GPTBot, ClaudeBot, CCBot, Google-Extended…; search engines are unaffected) and
  extra rules added as written. The page shows the exact robots.txt crawlers get.
- **Sitemap**: built automatically at `/sitemap.xml`. Switched-off pages and pages set to “noindex”
  (Pages → page → Page & SEO → Search engines) are left out.
- **Verification**: Google Search Console, Bing, Pinterest and Yandex meta tags.
- **Sharing**: the X (Twitter) account credited on shared links.

Each change reaches the website on save (through the revalidation set under **Frontend**). On the
website, `NEXT_PUBLIC_SITE_INDEXABLE` is now only a fallback for when the CMS can't be reached;
setting it to `false` forces a deployment (e.g. staging) out of search whatever the CMS says.

## API

All read endpoints return `{ "data": … }` in the website’s own TypeScript
shapes (`app/Http/Resources/Transformers.php`). Responses are cached and the
cache is cleared whenever content is saved.

| Method | Path | |
|---|---|---|
| GET | `/api/v1/site` | Public settings (never SMTP, tokens or secrets) |
| GET | `/api/v1/pages`, `/api/v1/pages/{slug}` | Page SEO + sections keyed by name (+ `hidden`) |
| GET | `/api/v1/brands`, `/api/v1/brands/{slug}` | |
| GET | `/api/v1/categories`, `/api/v1/categories/{slug}` | |
| GET | `/api/v1/products?category=&brand=&featured=` | |
| GET | `/api/v1/testimonials` | |
| GET | `/api/v1/instagram?limit=5` | Latest posts, fetched with the saved token |
| GET | `/api/v1/redirects`, `/api/v1/scripts`, `/api/v1/sitemap` | |
| POST | `/api/v1/contact` | `name, email, interest, message, phone?, company?, page?` |

The contact endpoint is rate-limited (5/min, 50/day per visitor) and ignores
any submission that fills the hidden `company_website` honeypot. The website
forwards submissions from its own server (`src/app/api/contact/route.ts`) with
the visitor’s address signed by the shared secret, so each visitor has their
own limit. If the CMS can’t be reached, the website emails the inquiry with
its `GMAIL_*` settings instead, so nothing is lost.

## Updating the seed content

`database/seeders/data/content.json` is exported from the website’s built-in
content (`src/content/defaults.ts` and `src/data/*`). After adding a section or
data on the website:

```bash
# from the repository root (Node 22+)
node --experimental-strip-types --no-warnings backend/scripts/export-frontend-content.mjs
cd backend && php artisan db:seed --force   # only adds what's missing; never overwrites admin edits
```

## Deploying

Any PHP 8.2+ host works (Forge, Ploi, a VPS, cPanel). Set `APP_ENV=production`,
`APP_DEBUG=false`, `APP_URL` to this server (e.g. `https://cms.naturalwunderz.com`),
`FRONTEND_URL` to the website, and use MySQL/Postgres or keep SQLite. Then:

```bash
php artisan migrate --force
php artisan db:seed --force      # first deploy only
php artisan storage:link
php artisan optimize
```

On hosts where the document root can’t point at `public/`, the root
`index.php` and `.htaccess` serve the app safely from the project folder.

Add a cron entry for `php artisan schedule:run` every minute so the Instagram
token is refreshed weekly. On the website’s host set `CMS_API_URL` and
`REVALIDATE_SECRET`, and fill in **Site settings → Frontend** with
`https://www.nw-brands.com/api/revalidate` and the same secret.

The CMS sends `X-Robots-Tag: noindex` on everything it serves, so it never
shows up in search results.

## Tests

```bash
php artisan test
```

`tests/Feature/AdminTest.php` opens every admin screen, saves every page,
brand, category, product and review without changes and checks nothing
changed, and checks edits reach the API. `InquiryAndSeoTest.php` covers the
contact form (validation, honeypot, rate limit, CMS-managed choices),
redirects and scripts.
