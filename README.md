# sl-contribution-ui

Frontend UI for the Star Legends contribution platform: admins create
contribution drives for a cause, and the public contributes any amount
toward the goal, paid by mobile money or card through Paystack. No
contributor account is needed.

The backend lives in
[sl-contribution-api](https://github.com/bliss-armah/sl-contribution-api).
This UI talks to that API only; it never talks to Paystack or the
database directly.

Payments are not live yet: public pages show a disabled
"Contributions open soon" button until the Paystack phase ships.

## Pages

- `/` - active contributions, fetched server-side from `GET /campaigns`
- `/c/[slug]` - public contribution page (story, progress, deadline,
  share link, OpenGraph metadata); 404 for missing or non-active drives
- `/admin/login` - admin login
- `/admin` - dashboard listing all contributions in every status
- `/admin/new` - create a contribution (draft or active); on success it
  returns to the dashboard

## Auth approach

The API token never reaches browser JavaScript. `POST /api/auth/login`
(route handler) proxies credentials to the API and stores the returned
token in an httpOnly, SameSite=Lax cookie (`Secure` in production).
Admin pages read the cookie server-side and verify it against
`GET /auth/me` on every load; `src/proxy.ts` redirects cookie-less
visitors to `/admin/login` before rendering. Creating a contribution
goes through `POST /api/admin/campaigns`, which attaches the token
server-side. `POST /api/auth/logout` clears the cookie.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- ESLint
- npm

## Getting started

Install dependencies:

```bash
npm install
```

Copy the example environment file and adjust if your API runs elsewhere:

```bash
cp .env.example .env.local
```

`NEXT_PUBLIC_API_URL` points at the API (default `http://localhost:4000`).
Start the API first (see the API repo), then run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If the API is down,
public pages still render with a friendly "could not be loaded" message.

## Build

```bash
npm run build
npm start
```

## Lint

```bash
npm run lint
```
