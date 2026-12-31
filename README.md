# Agro Inspo frontend

The Agro Inspo institute site: webinars, free articles, e-books, a question forum, member accounts and the admin. React, Vite and TypeScript, with one plain CSS file.

The API lives in a separate repo: [agroinspo-b](https://github.com/dip-six042/agroinspo-b).

## See it with sample content

Node.js 22.13 or newer. Run `npm install` once in both folders, then:

1. In the backend folder: `npm run demo`
2. In this folder: `npm run demo`, then open http://localhost:5199

The backend prints the sample log-ins. Nothing real is used: no live data, emails or money.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run demo` | Site on port 5199, for the sample content |
| `npm run dev` | Site on port 3000, for a backend started with `npm run dev` |
| `npm run build` | Production build in `dist/` |
| `npm run lint` | TypeScript check |

## Where things are

| Path | What it holds |
| --- | --- |
| `src/App.tsx` | Which address shows which page |
| `src/pages/` | Public and member pages |
| `src/admin/` | Admin pages, downloaded only when opened |
| `src/ui.tsx`, `src/index.css` | Shared pieces and all the styling |
| `src/lib/` | API client, log-in, page addresses, dates (always Nigeria time) |
| `src/photos/` | Free stock photos; credits are in the footer |
| `design/` | The approved design the pages were built from |

## Host on Vercel

Framework preset: Vite. No environment variables are needed. `vercel.json` sends `/api` to the API on Render, so log-in cookies stay on the site's own domain, and sends every other address to the app. If the API moves, change the address there.

The site before the institute is kept at the git tag `before-institute`.
