# Ajrak Impex Admin Panel

The admin panel is available at `/admin` and is protected by the site's existing JWT httpOnly cookie plus the `ADMIN_USER_IDS` allowlist.

## Setup

1. Set `ADMIN_USER_IDS` to the numeric IDs of administrator users (comma-separated).
2. The CMS tables are created automatically on the first database-backed request. A portable copy is also in `sql/cms_schema.sql`.
3. Uploaded files are written to `public/uploads/{blog,news,product,thumbnail}` and their stored public path is saved in the `media` table. Only these stored paths are used when displaying images.

## Content behaviour

- Existing static product, blog, and news arrays remain untouched and continue to display.
- New records created in the admin panel are saved in the database and merged with the static content. Duplicate slugs are shown once.
- Dashboard counts include both existing static content and database records, deduplicated by slug.
- Blogs and news support Tiptap JSON content with structured images, tables, charts, and groups.

## Editor structure

Rich text is stored as a whitelisted Tiptap JSON document. Blocks are rendered on public pages by `components/admin/content/RichTextRenderer.jsx`. Only known node and mark types are accepted; arbitrary HTML and script attributes are discarded by `lib/cmsContent.js`.
