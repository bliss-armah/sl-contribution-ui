# sl-contribution-ui

Frontend UI for the Star Legends contribution platform: admins create
contribution drives for a cause, and the public contributes any amount
toward the goal, paid by mobile money or card through Paystack. No
contributor account is needed; accounts are an upgrade (personal
space, badges, leaderboards), never a wall in front of paying.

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
- `/leaderboard` - global contributor leaderboard (all-time / this
  month); campaign pages also show their own top contributors
- `/register`, `/login` - contributor account sign-up / login
  (`?next=` honored for internal paths only)
- `/me` - personal space: totals, badges, my contributions, claim a
  guest contribution by reference + phone
- `/me/profile` - edit display name/username, leaderboard opt-out,
  avatar upload, change password
- `/u/[username]` - public profile (total hidden when opted out)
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

Contributor accounts use the same pattern with a separate cookie
(`sl_user_token`, never interchangeable with the admin session):
`POST /api/users/register|login` store the API token httpOnly,
`GET /users/me` verifies it server-side for the header and `/me`
pages, and profile/claim/password/avatar mutations proxy through
`/api/users/me/*`. Contributing goes through
`POST /api/campaigns/[slug]/contributions`, which attaches the user
token when signed in (guests unchanged, Idempotency-Key forwarded, client IP derived
server-side and sent as `x-sl-client-ip` with the `x-sl-ui-secret`
proxy secret; a stale session retries once as guest, and the form
warns a signed-in contributor when the response says the contribution
was not linked to their account). Avatar
URLs come back relative to the API origin and are absolutized with
`NEXT_PUBLIC_API_URL` (`avatarSrc` in `src/lib/api.ts`); they render
with plain `img`, like campaign photos, because the API origin varies
by environment and there is no stable host for `next/image` config.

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

`UI_PROXY_SECRET` is a server-only shared secret: the same value must
be set on the API. Proxied register/login/password/claim/avatar/
contribute requests carry it as the `x-sl-ui-secret` header, together
with `x-sl-client-ip` (the client IP derived from platform-trusted
headers, never a raw forwarded chain), so the API can trust the IP
for its per-IP rate limits. Never rename it with a `NEXT_PUBLIC_`
prefix and never commit a real value; that would ship it to every
browser. It may be left empty only for local dev against an API that
does not require it yet; in production both sides must set it.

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
