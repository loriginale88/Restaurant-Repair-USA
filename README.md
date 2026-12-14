# restaurantrepairfl.com → www.restaurantrepairusa.com

**This repo is now a redirect.** Restaurant Repair USA's main site is **https://www.restaurantrepairusa.com** (built from the `FL-Restaurant-Repair-…` repo). Every request to restaurantrepairfl.com gets a permanent **301 redirect** there, so search engines treat the two domains as one site and nothing competes as duplicate content.

| Request on restaurantrepairfl.com | Redirects to |
|---|---|
| `/` and any unknown path | `https://www.restaurantrepairusa.com/` |
| `/request-service/…`, `/api/request-service` | `https://www.restaurantrepairusa.com/contact/` |
| any query string (`?utm_source=…`) | kept on the new URL |

The redirect is `worker/index.js`; `wrangler.jsonc` deploys only that script.

## Cloudflare setup (one time)

1. **Add restaurantrepairfl.com to Cloudflare** (Dashboard → Add a domain → Free plan) and switch the nameservers at the registrar to the two Cloudflare gives you.
2. **Workers & Pages → Create → Import a repository →** `Restaurant-Repair-USA`:

   | Field | Value |
   |---|---|
   | Project name | `restaurantrepairfl` (must match `name` in `wrangler.jsonc`) |
   | Production branch | `main` |
   | Build command | leave blank |
   | Deploy command | `npx wrangler deploy` |
   | Path | `/` |

3. **Save and Deploy**, then open the Worker → **Settings → Domains & Routes → Add → Custom domain** and add `restaurantrepairfl.com`, then again for `www.restaurantrepairfl.com`.
4. **Test:** `https://restaurantrepairfl.com` and `https://www.restaurantrepairfl.com/anything?utm_source=test` should both land on `https://www.restaurantrepairusa.com/…` with a 301.

Set up www.restaurantrepairusa.com (GitHub Pages DNS) first, so the redirect lands on a working site.

## The old one-page site (not deployed)

`public/` still holds the branded restaurantrepairfl.com landing page (ice machine sales and service, walk-in cooler preventive maintenance), with `site.json` + `scripts/sync.mjs` for contact details and `brand/` for the logo, emblem, PM tag and brand colours (PMS 287 blue, PMS 186 red, PMS 429 silver). It's kept as a source for the brand kit and copy; Cloudflare no longer serves it. To serve it again, restore the `assets` block in `wrangler.jsonc` from commit `ffa0e10` and the previous `worker/index.js`.

## Checks

```sh
npm install
npx wrangler deploy --dry-run   # validates wrangler.jsonc; uploads under 1 KB (the redirect script only)
npm run dev                      # local: curl -I http://localhost:8787/ → 301
```
