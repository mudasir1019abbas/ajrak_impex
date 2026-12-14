# Ajrak Impex International

Ajrak Impex International is a full-stack company website for presenting the business, its
products and services, and its global trade activities.

The site includes company and team information, news, contact details, and authenticated
customer accounts. Administrators can review registered customer accounts through a
dedicated dashboard.

## Technology

- Next.js 16 App Router and React 19
- JavaScript
- Tailwind CSS 4
- MySQL for customer accounts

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


