# Blog & News Social Sharing with Open Graph Thumbnail Previews

**Project:** Ajrak Impex International (`ajrak_impex`, Next.js `16.4.6`)  
**Scope:** Frontend-only social sharing (`navigator.share` + clipboard fallback) and dynamic Open Graph / Twitter Card metadata for Blog and News articles.

---

## 1. Summary of Modified & Created Files

### Created Files

| File | Purpose |
|---|---|
| `components/ShareButton.js` | Reusable `"use client"` Share button supporting native `navigator.share()`, automatic `navigator.clipboard.writeText()` (with `document.execCommand("copy")` fallback), and accessible `"Link copied!"` visual confirmation. |
| `docs/blog-news-sharing-report.md` | Documentation summarizing modified files, sharing workflow, Open Graph metadata tags, and verification results. |

### Modified Files

| File | Changes |
|---|---|
| `components/Icons.js` | Added `Share` and `Check` inline SVG icon components (`stroke="currentColor"`). |
| `lib/seo.js` | Added `DEFAULT_ARTICLE_OG_IMAGE` (`/images/logo/ajrak-bull-emblem.png`), `toAbsoluteUrl()`, `buildArticleMetadata()`, and optional `ogTitle`, `siteName`, and `publishedTime` support in `buildPageMetadata()`. |
| `components/BlogList.js` | Added `<ShareButton>` inside every blog card footer alongside `Read more`, passing `path="/blogs/${post.slug}"`, `title`, and `description`. |
| `components/NewsList.js` | Added `<ShareButton>` to both the featured news card (`newsArticles[0]`) and secondary news list cards (`newsArticles.slice(1)`), passing `path="/news/${slug}"`, `title`, and `description`. |
| `app/blogs/[slug]/page.js` | Updated `generateMetadata()` to use `buildArticleMetadata()` with existing blog thumbnail priority (`cardImage || bannerImage || featureImage`) and fallback image, and added `<ShareButton variant="detail" />` to top and bottom action bars. |
| `app/news/[slug]/page.js` | Updated `generateMetadata()` to use `buildArticleMetadata()` with existing news thumbnail (`article.image || article.images?.[0]`) and fallback image, and added `<ShareButton variant="detail" />` to top and bottom action bars. |

---

## 2. How the Share Button Works (Frontend-Only)

1. **Always Targets the Individual Article URL**:
   - Blog cards (`components/BlogList.js`) and Blog detail pages (`app/blogs/[slug]/page.js`) pass `/blogs/${post.slug}` to `ShareButton`.
   - News cards (`components/NewsList.js`) and News detail pages (`app/news/[slug]/page.js`) pass `/news/${article.slug}` to `ShareButton`.
   - Listing URLs (`/blogs`, `/news`) are never shared.
   - Inside `ShareButton`, `new URL(path, window.location.origin).toString()` builds the complete shareable URL in the browser.

2. **Native Web Share API + Clipboard Fallback**:
   - On click, `ShareButton` checks if `navigator.share` is available and calls:
     ```js
     await navigator.share({
       title,
       text: description ? `${title} — ${description}` : title,
       url: shareUrl,
     });
     ```
   - If the user dismisses the native share sheet (`AbortError`), nothing else happens.
   - If `navigator.share` is unavailable (typical on desktop browsers) or fails with another error, `ShareButton` falls back to `navigator.clipboard.writeText(shareUrl)` (with a temporary `<textarea>` + `document.execCommand("copy")` fallback if needed).
   - Once copied, the button switches to a check icon and displays **"Link copied!"** for 2.5 seconds alongside a screen-reader `aria-live="polite"` status message.

3. **Placement & Accessibility**:
   - Card buttons are placed outside `<Link>` wrappers inside `<article>` containers and call `event.preventDefault()` / `event.stopPropagation()` so clicking Share never triggers navigation.
   - Styling uses the existing Ajrak Impex palette (`navy-800`, `maroon-700`, `slate-*`).

---

## 3. How Dynamic Thumbnail Previews (Open Graph) Work

Both `app/blogs/[slug]/page.js` and `app/news/[slug]/page.js` export `generateMetadata({ params })` using `buildArticleMetadata()` from `lib/seo.js`.

For every Blog and News detail page, Next.js renders:

- `og:title` – Article title directly (`post.title` or `article.title`)
- `og:description` – Article summary (`post.subtitle` or `article.text`)
- `og:url` – Absolute article URL via `toAbsoluteUrl(path)` (`NEXT_PUBLIC_SITE_URL` / `VERCEL_PROJECT_PRODUCTION_URL` / `http://localhost:3000`)
- `og:image` – Article's existing thumbnail (`post.cardImage || post.bannerImage || post.featureImage` for Blogs; `article.image || article.images?.[0]` for News), falling back to `DEFAULT_ARTICLE_OG_IMAGE` (`/images/logo/ajrak-bull-emblem.png`) when an article has no thumbnail
- `og:site_name` – `Ajrak Impex`
- `og:type` – `article` (with `publishedTime` when present on blog posts)
- `twitter:card` – `summary_large_image`
- `twitter:title` & `twitter:description` – Article title and description
- `twitter:image` – Same resolved article thumbnail URL

All `/blogs/*`, `/news/*`, and `/images/*` routes are excluded from the auth matcher in `proxy.js` (`["/account/:path*", "/admin/:path*"]`), so social crawlers (WhatsApp, LinkedIn, X/Twitter, Facebook) can fetch both the page HTML metadata and thumbnail image files publicly without authentication or extra API endpoints.

---

## 4. Production Deployment Note

Set `NEXT_PUBLIC_SITE_URL` (e.g., `https://ajrakimpex.com`) in the hosting environment so `getSiteUrl()` and `toAbsoluteUrl()` emit production `https://` URLs in `og:url`, `og:image`, and `twitter:image` tags.
