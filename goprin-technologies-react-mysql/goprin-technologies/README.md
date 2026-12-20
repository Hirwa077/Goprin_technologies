# Goprin Technologies

Company website: **React (JSX)** frontend, **Express** API, **MySQL** database.

Converted from the original TanStack Start + TypeScript + Supabase (Postgres) project. The design,
copy, pages and admin dashboard are unchanged.

## Stack

| Layer      | Before                                 | Now                                                     |
| ---------- | -------------------------------------- | ------------------------------------------------------- |
| Language   | TypeScript (`.tsx`)                    | JavaScript (`.jsx` components, `.js` modules)           |
| Framework  | TanStack Start (SSR) + TanStack Router | React 19 SPA (Vite) + React Router                      |
| Data fetch | Server functions + Supabase client     | REST API (`/api/*`) + TanStack Query                    |
| Database   | Supabase Postgres + Row Level Security | **MySQL 8** (`db/schema.sql`), rules in the API         |
| Admin auth | Supabase Auth + `user_roles`           | Email/password in `admin_users`, JWT in httpOnly cookie |
| Email      | `@lovable.dev/email-js`                | Nodemailer over SMTP (optional)                         |
| Styling    | Tailwind v4 + shadcn/ui                | Same `styles.css`, same Radix `Select`                  |

## Project layout

```
db/schema.sql            MySQL tables + default company content
server/                  Express API
  src/routes/            public.js · auth.js · admin.js
  scripts/migrate.js     create database, tables, default content
  scripts/create-admin.js
client/                  React app (Vite)
  src/pages/             Home, About, Services, Projects, ProjectDetail, Contact, Admin
  src/routes.jsx         route table + loaders
  src/lib/api.js         API client
```

## Setup

Requires **Node 20.19+ (or 22.12+)** and **MySQL 8+**.

```sh
npm install
cp .env.example .env          # then edit: DB_*, JWT_SECRET, SMTP_* (optional)
npm run db:migrate            # creates the database, tables and default content (safe to re-run)
npm run admin:create          # prompts for the admin password (min 10 chars)
npm run dev                   # API on :3001, React on http://localhost:5173
```

`npm run db:migrate` needs a MySQL user allowed to `CREATE DATABASE`. If you prefer to create the
database yourself, create it first with `utf8mb4` and give the app user access to it.

The admin email comes from `ADMIN_EMAIL` in `.env`. Sign in at `/admin`.

## Production

```sh
npm run build                 # builds client/dist
NODE_ENV=production npm start # Express serves the API and the built React app on $PORT
```

- Set `NODE_ENV=production` and a real `JWT_SECRET` (32+ random characters); the server refuses to
  start without one.
- Serve it over HTTPS. The session cookie is `Secure` in production.
- Behind nginx / a load balancer / Cloudflare set `TRUST_PROXY=1` so rate limiting sees real IPs.
- Run `npm run db:migrate` on each deploy; it only creates what is missing.

## How the old Supabase rules map to the API

| Supabase RLS policy                                    | Now                                                                             |
| ------------------------------------------------------ | ------------------------------------------------------------------------------- |
| anon can read published projects / visible services    | `GET /api/site` filters `published = 1` / `visible = 1`                         |
| anyone can read `company_content`                      | `GET /api/site`                                                                 |
| inquiries inserted server-side, admin-only read/update | `POST /api/inquiries` (validated, rate-limited); admin routes require a session |
| admin-only insert/update/delete                        | `/api/admin/*` behind `requireAdmin`                                            |
| `has_role(auth.uid(), 'admin')`                        | Row exists in `admin_users` (checked on every request)                          |
| trigger that made the company email an admin           | `npm run admin:create` (public sign-up is removed)                              |

Other security measures: bcrypt password hashes, login and inquiry rate limits, zod validation on
every write, `http(s)`-only URLs for images and links, helmet + CSP headers, and a required
`X-Requested-With` header on every state-changing request (CSRF).

## Inquiry emails

Inquiries are always saved to MySQL. To also receive an email, fill in `SMTP_*`, `MAIL_FROM` and
`NOTIFY_TO` in `.env` (for Gmail use an App Password). With `SMTP_HOST` empty, emails are skipped
and the server logs that. A mail failure never loses an inquiry.

## Moving existing data from Supabase

The new database starts with the default company content and the 7 default services. To bring over
real data (projects, edited services, inquiries), export each table from Supabase as CSV and
import it into the matching MySQL table. Two things need converting:

- `projects.image_urls` is a Postgres array (`{a,b}`); MySQL expects JSON (`["a","b"]`).
- Booleans become `1` / `0`, and ids can stay as they are (`CHAR(36)`).

## Notes

- **Not server-rendered any more.** The site is now a single-page app. Page titles and meta tags
  update per page in the browser, but link-preview crawlers (WhatsApp, LinkedIn, etc.) only see the
  defaults in `client/index.html`. If link previews matter, add prerendering later.
- **Hero globe image.** The original `technology-globe.png` was a hosted asset that was not in the
  source zip, so `client/src/assets/technology-globe.svg` is a stand-in. To use the original, drop
  it in `client/src/assets/` and change the import in `client/src/pages/Home.jsx`.
- Tests: `npm test` (React route tests, server validation tests).
