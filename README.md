# Ajrak Impex International

Ajrak Impex International is a full-stack company website for presenting the business, its
products and services, and its global trade activities.

The site includes company and team information, news, contact inquiries, and authenticated
customer accounts. Administrators can review customer accounts and manage incoming inquiries
through a dedicated dashboard.

## Technology

- Next.js 16 App Router and React 19
- JavaScript
- Tailwind CSS 4
- MySQL for customer accounts and contact inquiries

## Deploying on Hostinger

Deploy this project as a **Node.js web app**, not as a static site. The API routes,
authentication, database access, and image optimization require a running Node.js server.

1. Push the project to a GitHub repository and import it in hPanel under **Websites > Add Website > Node.js Apps**.
2. Select Node.js **20.19 or newer**.
3. Configure the app commands:
   - Install: `npm ci`
   - Build: `npm run build`
   - Start: `npm start`
4. Add the production environment variables below in hPanel, then deploy.

The start script uses the `PORT` environment variable provided by Hostinger.

| Variable | Value |
| --- | --- |
| `DB_HOST` | MySQL hostname shown in hPanel |
| `DB_PORT` | MySQL port, usually `3306` |
| `DB_USER` | MySQL username |
| `DB_PASSWORD` | MySQL password |
| `DB_NAME` | MySQL database name |
| `JWT_SECRET` | Random secret of at least 32 characters |
| `ADMIN_USER_IDS` | Comma-separated IDs of existing users who can access `/admin` |
| `NEXT_PUBLIC_SITE_URL` | Public site URL, including `https://`; set before building |

Use the database hostname provided by Hostinger rather than assuming it is `localhost`.
Do not upload `.env` files or commit production secrets. The app creates its database
tables on first use; the optional schema is in [`sql/schema.sql`](./sql/schema.sql).
