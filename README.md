# Restaurant Repair USA: restaurantrepairfl.com

Restaurant Repair USA: ice machine, walk-in cooler & commercial refrigeration repair in South Florida. Blast freezers, gelato equipment, wine coolers & hoods.

The site starts as one landing page for **commercial ice machine sales and service** and **walk-in cooler and freezer preventive maintenance**, built for restaurants, bakeries, hotels and country clubs.

## Stack

- **Cloudflare Workers with static assets.** Every page is a static HTML file in `public/`. There is no build step.
- **`worker/index.js`** runs only for `/api/*` (`assets.run_worker_first` in `wrangler.jsonc`). It receives the service request form, validates it, and forwards it to `LEAD_FORWARD_URL`.
- **One stylesheet** (`public/css/site.css`) and **one self-hosted font** (Archivo, variable weight, latin subset, 35 KB, OFL licence in `public/fonts/OFL.txt`). There are no third-party scripts, trackers or CDNs.
- **`public/_headers`** sets security headers and long caching for the font.

## Cloudflare setup (Workers & Pages → Create → Import a repository)

| Field | Value |
|---|---|
| Project name | `restaurantrepairfl` (must match `name` in `wrangler.jsonc`) |
| Production branch | `main` |
| Build command | leave blank |
| Deploy command | `npx wrangler deploy` |
| Non-production branch deploy command | `npx wrangler versions upload` |
| Path | `/` |

After the first deploy, open **Settings → Domains & Routes** and add the custom domains `restaurantrepairfl.com` and `www.restaurantrepairfl.com`. Then add a redirect rule that sends `www` to the bare domain. The pages' canonical URLs all point to `https://restaurantrepairfl.com/`.

## Settings

Set these in `wrangler.jsonc` under `"vars"`, which takes priority on every deploy, or in the Worker's **Settings → Variables and Secrets**.

| Variable | What it does |
|---|---|
| `LEAD_FORWARD_URL` | Where service requests are delivered, for example a Formspree endpoint such as `https://formspree.io/f/xxxxxxxx`. **Until this is set, the form tells customers that online requests aren't connected yet.** |
| `PUBLIC_PHONE` | Optional. A phone number shown on the form's error pages so a customer can call instead. |

## Go-live checklist

The home page is `noindex` until these are done:

1. **Phone number.** Add it to the header, the hero, the footer and the `LocalBusiness` JSON-LD (`telephone`) in `public/index.html`, and set `PUBLIC_PHONE`.
2. **Service area.** Confirm the counties and cities. Add them to the copy and to `areaServed` in the JSON-LD, which currently says only "South Florida".
3. **Form delivery.** Create the inbox (for example a Formspree form that emails the office), set `LEAD_FORWARD_URL`, deploy, and send one test request.
4. **Address.** If customers can visit, add the street address to the JSON-LD and footer. If the business only travels to customers, leave the address off and keep `areaServed`.
5. **Remove** `<meta name="robots" content="noindex, follow">` from `public/index.html`.
6. **Google Search Console.** Verify the domain and submit `https://restaurantrepairfl.com/sitemap.xml`.

## Checks

```sh
npm install
npm run check   # titles ≤ 60, descriptions ≤ 160, valid JSON-LD, FAQ markup = visible FAQ, local links exist, img alt/size
npx wrangler deploy --dry-run
npm run dev     # local preview at http://localhost:8787
```
