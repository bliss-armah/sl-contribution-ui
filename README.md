# sl-contribution-ui

Frontend UI for the Star Legends contribution platform: admins create
contribution drives for a cause, and the public contributes any amount
toward the goal, paid by mobile money or card through Paystack. No
contributor account is needed.

The backend lives in
[sl-contribution-api](https://github.com/bliss-armah/sl-contribution-api).
This UI talks to that API only; it never talks to Paystack or the
database directly.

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

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm start
```

## Lint

```bash
npm run lint
```
