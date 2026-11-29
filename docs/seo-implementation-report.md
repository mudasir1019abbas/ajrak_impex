# SEO Implementation Report

**Project:** Ajrak Impex International (`ajrak-impex`, Next.js `16.4.6`)  
**Date:** 2026-11-30  
**Domain:** `https://ajrakimpex.com` (resolved dynamically via `NEXT_PUBLIC_SITE_URL`)

---

## 1. Executive Summary

A complete technical SEO setup was implemented for the Next.js App Router application while preserving all existing UI design, styling, and application functionality. The implementation covers:

- Centralized site URL and metadata generation utilities (`lib/seo.js`)
- Dynamic `sitemap.xml` (`app/sitemap.js`) and `robots.txt` (`app/robots.js`)
- Root and per-page metadata (`title`, `description`, `alternates.canonical`, `openGraph`, `twitter`, `robots`)
- Schema.org JSON-LD structured data (`components/JsonLd.js`)

---

## 2. Files Added & Updated

### New Files

| File | Purpose |
|---|---|
| `lib/seo.js` | Exports `SITE_NAME`, `DEFAULT_TITLE`, `DEFAULT_DESCRIPTION`, `DEFAULT_OG_IMAGE`, `getSiteUrl()`, `buildPageMetadata()`, and `serializeJsonLd()`. |
| `components/JsonLd.js` | Renders Schema.org JSON-LD safely via a native `<script type="application/ld+json">` tag using `serializeJsonLd()`. |
| `app/sitemap.js` | Programmatically generates `/sitemap.xml` for all public static and dynamic routes. |
| `app/robots.js` | Generates `/robots.txt` allowing public crawling, disallowing private/API paths, and linking `/sitemap.xml`. |

### Updated Files

| File | Changes |
|---|---|
| `app/layout.js` | Uses `getSiteUrl()` for `metadataBase`, adds default `robots`, `openGraph` (`url: "/"`), and `twitter` metadata, and injects global `Organization` and `WebSite` JSON-LD schemas. |
| `app/page.js` | Exports `metadata` via `buildPageMetadata({ path: "/" })` for canonical URL, Open Graph, and Twitter tags. |
| `app/about/page.js` | Updated `metadata` via `buildPageMetadata()` with canonical `/about` and social tags. |
| `app/careers/page.js` | Updated `metadata` via `buildPageMetadata()` with canonical `/careers` and social tags. |
| `app/contact/page.js` | Updated `metadata` via `buildPageMetadata()` with canonical `/contact` and social tags. |
| `app/global-trade/page.js` | Updated `metadata` via `buildPageMetadata()` with canonical `/global-trade` and social tags. |
| `app/how-we-work/page.js` | Updated `metadata` via `buildPageMetadata()` with canonical `/how-we-work` and social tags. |
| `app/news/page.js` | Updated `metadata` via `buildPageMetadata()` with canonical `/news` and social tags. |
| `app/products/page.js` | Updated `metadata` via `buildPageMetadata()` with canonical `/products` and social tags. |
| `app/services/page.js` | Updated `metadata` via `buildPageMetadata()` with canonical `/services` and social tags. |
| `app/team/page.js` | Updated `metadata` via `buildPageMetadata()` with canonical `/team` and social tags. |
| `app/models/[model]/page.js` | Updated `generateMetadata` to use `buildPageMetadata()` with canonical `/models/[model]` and social tags. |
| `app/products/[category]/page.js` | Updated `generateMetadata` with category image/alt, canonical `/products/[category]`, social tags, and added `CollectionPage` + `BreadcrumbList` JSON-LD. |
| `app/services/[slug]/page.js` | Updated `generateMetadata` with canonical `/services/[slug]`, social tags, and added `CollectionPage` (for divisions) / `Service` (for individual services) + `BreadcrumbList` JSON-LD. |
| `app/news/[slug]/page.js` | Updated `generateMetadata` with `type: "article"`, lead image, canonical `/news/[slug]`, social tags, and added `NewsArticle` + `BreadcrumbList` JSON-LD. |

> **Note:** Private/auth routes (`/login`, `/signup`, `/account`, `/admin`) retain their existing `robots: { index: false, ... }` directives untouched.

---

## 3. Technical Details

### 3.1 Site URL Resolution & Canonical URLs
- `getSiteUrl()` reads `NEXT_PUBLIC_SITE_URL` (falling back to `VERCEL_PROJECT_PRODUCTION_URL` or `http://localhost:3000`), ensures an `http://` or `https://` protocol is present, and strips trailing slashes.
- `app/layout.js` sets `metadataBase: new URL(siteUrl)`, allowing relative `alternates.canonical` paths (e.g., `/about`, `/products/machinery`) to resolve cleanly to absolute URLs.

### 3.2 `sitemap.xml` Coverage (`app/sitemap.js`)
The generated sitemap includes:
- **Static pages:** `/`, `/about`, `/services`, `/products`, `/global-trade`, `/how-we-work`, `/team`, `/news`, `/careers`, `/contact`
- **Business models:** `/models/trade-with-us`, `/models/back-a-product`, `/models/grow-with-us`
- **Product categories:** All 12 categories from `data/products.js` (`/products/<slug>`)
- **Service divisions & services:** All 3 divisions and 29 services from `data/services.js` (`/services/<slug>`)
- **News articles:** All articles from `newsArticles` in `app/news/page.js` (`/news/<slug>`)

### 3.3 `robots.txt` Rules (`app/robots.js`)
```txt
User-Agent: *
Allow: /
Disallow: /api/
Disallow: /admin
Disallow: /account

Sitemap: <siteUrl>/sitemap.xml
```

### 3.4 Structured Data (JSON-LD)
All JSON-LD payloads are serialized with `serializeJsonLd()` (`JSON.stringify(data).replace(/</g, "\\u003c")`) to prevent HTML/XSS injection:

- **Global (`app/layout.js`):**
  - `Organization` (`@id: <siteUrl>/#organization`): company legal name, alternate name, logo (`/images/logo/ajrak-bull-emblem.png`), email, telephone, Karachi head office `PostalAddress`, and `sameAs` social links.
  - `WebSite` (`@id: <siteUrl>/#website`): linked to the `Organization` publisher.
- **Product Categories (`app/products/[category]/page.js`):**
  - `CollectionPage` with `ItemList` of products in the category.
  - `BreadcrumbList` (`Home` → `Products` → `<Category>`).
- **Services & Divisions (`app/services/[slug]/page.js`):**
  - `CollectionPage` for service divisions.
  - `Service` (linked to `provider: { "@id": "<siteUrl>/#organization" }`) for individual services.
  - `BreadcrumbList` (`Home` → `Services` → `<Division or Service>`).
- **News Articles (`app/news/[slug]/page.js`):**
  - `NewsArticle` with `headline`, `description`, `datePublished`, `image`, `author`, `publisher`, and `mainEntityOfPage`.
  - `BreadcrumbList` (`Home` → `News` → `<Article>`).

---

## 4. Verification Results

| Check | Outcome | Details |
|---|---|---|
| `npm run lint` | **Passed (0 errors)** | 1 pre-existing warning in `postcss.config.mjs` (`import/no-anonymous-default-export`). |
| `npm run build` | **Compiled cleanly; blocked on prerender in sandbox** | `next build --webpack` compiled in `7.4s` and finished TypeScript checks in `7ms`, then hit a Windows sandbox `EPERM: operation not permitted, mkdir` error on `.next\server\app\account.segments\account` during static prerendering. |

---

## 5. Recommended Next Steps

1. Run `npm run build` in a local non-sandboxed terminal (or deploy via Git push to Hostinger) to confirm full `.next` static prerendering.
2. Verify `NEXT_PUBLIC_SITE_URL=https://ajrakimpex.com` is set in Hostinger hPanel environment variables so canonical URLs, `sitemap.xml`, `robots.txt`, and JSON-LD `@id`s all use `https://ajrakimpex.com`.
3. After deployment, inspect:
   - `https://ajrakimpex.com/robots.txt`
   - `https://ajrakimpex.com/sitemap.xml`
   - Google Rich Results Test / Schema Markup Validator on key pages.
