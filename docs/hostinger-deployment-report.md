# Hostinger Deployment Issues & Resolution Report

**Project:** Ajrak Impex International (`ajrak-impex`, Next.js `16.4.6`)  
**Domain:** `ajrakimpex.com`  
**Hosting:** Hostinger Node.js Hosting (GitHub auto-deploy from `mudasir1019abbas/ajrak_impex`, branch `main`)  
**Date:** 2026-11-29 / 2026-11-30

---

## 1. Environment Overview

- **Runtime:** Node.js 20 (`npm run build`, output directory `.next`, standalone Next.js server).
- **Database:** Hostinger MySQL (`u965237744_shop`, user `u965237744_user`), accessed from the deployed app via `127.0.0.1:3306`.
- **Environment Variables:** Configured in Hostinger hPanel (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `ADMIN_USER_IDS`, `NEXT_PUBLIC_SITE_URL`).

---

## 2. Issues Encountered & Solutions

### Issue 1: Build Timeout / Out-of-Memory After 15m 14s
- **Build UUID:** `01a2274e-691d-71ff-a3b3-1f48b893c273` (commit `6572265`)
- **Symptom:** Build hung at `Creating an optimized production build ...` and failed after `15m 14s` with `ERROR: Failed to build the application` and no compiler error.
- **Cause:** `next.config.mjs` lacked `output: "standalone"` and had `reactCompiler: true` along with experimental flags (`cacheComponents: true`, `partialPrefetching: true`) increasing compilation overhead on the build server.
- **Resolution:** Added `output: "standalone"` in `next.config.mjs` and removed `reactCompiler: true`.

---

### Issue 2: `cacheComponents` Errors in `Footer.js` and Dynamic Routes
- **Build UUID:** `01a22776-6ea0-7056-bfbf-76ee244ac9b9` (commit `8124a20`)
- **Symptom:** Build failed in `26.2s` with 3 errors:
  - `components/Footer.js`: `To use "use cache", please enable the feature flag cacheComponents in your Next.js config.`
  - `app/models/[model]/page.js`: `Route segment config "instant" requires nextConfig.cacheComponents to be enabled.`
  - `app/news/[slug]/page.js`: `Route segment config "instant" requires nextConfig.cacheComponents to be enabled.`
- **Resolution (commit `f9d6b39`):**
  - Replaced `"use cache"` / `cacheLife("days")` in `components/Footer.js` with a static build-time `currentYear` constant.
  - Removed `export const instant = false` from `app/models/[model]/page.js` and `app/news/[slug]/page.js`.
  - Kept `cacheComponents: true` and `partialPrefetching: true` aligned in `next.config.mjs`.

---

### Issue 3: `ERR_INVALID_URL` During `/_not-found` Page Data Collection
- **Build UUID:** `01a2277b-e94c-71f4-a030-446bf981d7ab` (commit `f9d6b39`)
- **Symptom:** Build failed in `31.6s` during `Collecting page data` with:
  ```text
  TypeError: Invalid URL
  code: 'ERR_INVALID_URL',
  input: 'ajrakimpex.com'
  ```
- **Cause:** `NEXT_PUBLIC_SITE_URL` on Hostinger was set to `ajrakimpex.com` without an `https://` protocol, causing `new URL(siteUrl)` in `app/layout.js` to throw.
- **Resolution (commit `c030a91`):** Normalized the site URL in `app/layout.js` (and later centralized in `lib/seo.js` as `getSiteUrl()`) to prepend `https://` whenever `http://` or `https://` is missing.

---

### Issue 4: Turbopack PostCSS Child-Process Panic on `app/globals.css`
- **Build UUIDs:** `01a2277f-6d21-7122-b285-95d0689a91fb` (commit `c030a91`) & `01a22786-e291-71a4-b4c7-7165c038ecb3` (commit `f14b69c`)
- **Symptom:** Build failed in ~`42s` with a Turbopack panic while transforming `app/globals.css`:
  ```text
  Error [TurbopackInternalError]: [project]/app/globals.css [app-client] (css)
  Caused by:
  - creating new process
  - node process exited before we could connect to it with exit status: 0
  ```
- **Cause:**
  1. The project initially used `@tailwindcss/turbopack` without `postcss.config.mjs` and `@tailwindcss/postcss`.
  2. Even after adding `postcss.config.mjs` with `@tailwindcss/postcss`, removing `@tailwindcss/turbopack`, and regenerating `package-lock.json` (commit `f14b69c`), Turbopack's PostCSS worker child process still exited immediately on Hostinger's build environment.
- **Final Resolution (commit `262b217`):**
  - Updated `"build"` in `package.json` from `"next build"` to `"next build --webpack"` (the documented Next.js 16 option to opt out of Turbopack for production builds).

---

## 3. Final Deployment Verification

- **Build UUID:** `01a2278a-2cbd-7033-9b32-45b2860ee698` (commit `262b217`)
- **Status:** `completed`
- **Timings:**
  - Dependencies installed: `9.6s`
  - `next build --webpack` completed: `38.0s` (compiled in `8.2s`, 78 static/partial-prerendered pages generated)
  - Standalone output detected & published: `1.3s`
  - Node.js server restarted: `0.1s`
  - Total deployment time: `54.6s`
- **Runtime Logs (`hosting_nodejs_runtime-logs`):** Confirmed `▲ Next.js 16.4.6`, `✓ Ready in 0ms` on `http://0.0.0.0:3000`.
