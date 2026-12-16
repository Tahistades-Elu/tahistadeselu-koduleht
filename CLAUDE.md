# Tähistades Elu — public marketing site

The public website for **Tähistades Elu (LSCANDLES OÜ)**, an Estonian company
arranging celebration-of-life ceremonies. Static Nuxt site, built in GitHub Actions
and served from GitHub Pages at **tahistadeselu.ee**.

Repo `Tahistades-Elu/tahistadeselu-koduleht` — **public**. Nothing secret belongs in it.
Cloned in WSL at `~/projects/tahistadeselu-koduleht`. (Moved from
`wargunnerguy/tahistadeselu` on 2026-11-20; GitHub redirects the old name.)

## Scope

This repo is the marketing site and nothing else.

The self-service portal (`iseteenindus`) is a separate private project and is
**not developed from this folder** — it lives in WSL at
`~/projects/tahistadeselu-iseteenindus` (repo `Tahistades-Elu/tahistadeselu-iseteenindus`).
Do not add portal code, portal infrastructure, or client-data handling here.

## Rules

- **Marketing site only.** Pages, copy, images, links. Anything that needs a
  server, a login or a database belongs in the portal repo.
- **No API keys or secrets** — not in code, not in `.env.example`, not in commits.
  The repo and the built bundle are public.
- **No portal or client data** — no exports, test dumps or personal details of
  clients, even as fixtures.
- **No payment logic.** Prices are shown here; checkout and payment happen in the
  portal. Links to the portal are plain absolute `https://` links, never routed
  through `NuxtLink`/`localePath`.
- **Never touch `CNAME` or DNS** (see below).
- Line endings are LF, enforced by `.gitattributes`.

## Stack

- **Nuxt 4**, statically generated (`nuxt generate`) — output goes to `dist/`
- **Tailwind** via `@nuxtjs/tailwindcss`
- **`@nuxtjs/i18n`**, Estonian default, English at `/en/*`
  (`strategy: 'prefix_except_default'`)
- npm on CI; a `pnpm-lock.yaml` is also present in the repo

## Layout

| Path | What |
|---|---|
| `app/pages/` | one file per route — `index`, `teenused`, `pood`, `broneeri`, `kontakt`, `meist`, `privaatsus` |
| `app/components/` | `NavBar.vue`, `Footer.vue`, `PrePlanningPackages.vue` (the three pre-planning packages, shown on `index` and `teenused`; copy in `teenused.prePlanning`) |
| `app/composables/useScrollReveal.ts` | scroll-triggered reveal animation used across pages |
| `locales/et.ts`, `locales/en.ts` | all copy — pages read from these, they don't hardcode strings |
| `public/` | images and static assets |
| `CNAME` | `tahistadeselu.ee` — required by GitHub Pages, don't delete it |

Adding user-visible text means adding it to **both** `locales/et.ts` and
`locales/en.ts`. Estonian is the primary language; English is the translation.

## Forms

**Booking** is the portal's form (`<portal>/broneeri`, owner 2026-12-14: one form,
wherever a service is chosen). Every button links there prefilled via
`useCatalogue().bookingHref(type, package)`; this site's `/broneeri` only forwards
(for the menu, footer and old links). **`kontakt`** stays here and POSTs JSON to
the portal's public endpoint `<portal>/api/public/requests`
(`app/utils/sendRequest.ts`). Both land in
the portal's staff tab **Päringud**, with its access log, retention (12 months,
suspected spam 30 days) and backups. Until 2026-12-13 they went to a Google Apps
Script and Sheet; that is gone, along with the `APPS_SCRIPT_URL` variable.

- **Which portal** comes from the price feed the build read
  (`useCatalogue().requestsEndpoint()`): the staging build talks to the test
  portal, the live build to the live one. Local dev on the committed snapshot
  falls back to the live portal, which refuses any origin but tahistadeselu.ee —
  so local form tests fail rather than create real rows.
- **Local, whole system** (owner, 2026-12-16): with the local portal running on
  :3000, `npm run dev:local` fetches its feed into `.data/catalogue.local.json`
  and serves the site on :3001 from that. The Iseteenindus button, checkout,
  terms and forms then use the local portal, and the portal (with
  `NUXT_PUBLIC_DEV_WEBSITE_ORIGIN=http://localhost:3001` in its `.env`) links
  back here. `LOCAL_PORTAL=…` for another address (Tailscale). Builds ignore it.
- **Which website may post** is decided by the portal (CORS, portal repo
  `server/utils/websiteOrigins.ts`), not here.
- **Spam**: the hidden `website` field, and `t` — how long the form was open, in
  ms. The portal keeps anything that looks like a bot in a separate Spam list and
  emails nobody. Keep sending `t` from any new form.
- No secrets: the endpoint is public by design.

## Deploy

Push to `main` → `.github/workflows/deploy.yml` runs `npm run generate`, copies
`dist/index.html` to `dist/404.html` (so client-side routes survive a refresh on
Pages), and publishes to GitHub Pages. There is no manual deploy step.

The `npm run deploy` script in `package.json` is a leftover `gh-pages` path and is
not what production uses.

## DNS

Managed at Veebimajutus.ee. The site is the four A records at
`185.199.108–111.153` plus the `www` CNAME. **Do not touch those**, or the MX / SPF
/ DKIM / DMARC records — mail for the domain depends on them.

## Working style

Development happens in WSL2 (Ubuntu 24.04, bash), usually from a Claude Code session
started in the portal folder, which has this folder added as a working directory.
Run locally with `npm run dev -- --port 3002` (the portal's dev server uses 3000).

Branches: `main` is live (tahistadeselu.ee). `staging` will publish to
`koduleht-test.tahistadeselu.ee` once that is set up — same naming as the portal
(`iseteenindus` / `iseteenindus-test`).
