# Restaurant Repair USA: restaurantrepairfl.com

Restaurant Repair USA: ice machine, walk-in cooler & commercial refrigeration repair in South Florida. Blast freezers, gelato equipment, wine coolers & hoods.

The site starts as one landing page for **commercial ice machine sales and service** and **walk-in cooler and freezer preventive maintenance**, built for restaurants, bakeries, hotels and country clubs in **Broward, Palm Beach and Martin counties**.

For now, customers reach the business by **phone and email**, (866) 627-7889 and Support@RestaurantRepairUSA.com: Call buttons and pre-filled "Email a service request" links. There is no web form on the page. The design follows the Restaurant Repair USA brand kit (logo, PMS 287 blue, PMS 186 red, PMS 429 silver, brushed steel); see `brand/README.md`.

## Stack

- **Cloudflare Workers with static assets.** Every page is a static HTML file in `public/`. There is no build step.
- **`site.json`** is the one source for the phone number, email and service counties. `npm run sync` writes them into every page (`data-contact`, `data-contact-text` and `data-area` markers) and into the `LocalBusiness` JSON-LD (`telephone`, `email`, `areaServed`).
- **`worker/index.js`** runs only for `/api/*` (`assets.run_worker_first` in `wrangler.jsonc`). It's for the web form, which isn't on the page right now: it validates a request and forwards it to `LEAD_FORWARD_URL`. To bring the form back, restore the form section of `public/index.html` from commit `5c984eb` and set `LEAD_FORWARD_URL`.
- **One stylesheet** (`public/css/site.css`) and **one self-hosted font family** (Archivo, upright and italic variable files, latin subset, about 35 KB each, OFL licence in `public/fonts/OFL.txt`). There are no third-party scripts, trackers or CDNs.
- **`brand/`** holds the cut-out logo, emblem and PM tag that `public/img/` is made from, plus the brand colours. It isn't deployed.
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

## Contact details and service area

Edit `site.json`, then:

```sh
npm run sync    # writes phone, email and counties into ./public
npm run check
```

## Worker settings (only needed if the web form comes back)

Set these in `wrangler.jsonc` under `"vars"`, which takes priority on every deploy, or in the Worker's **Settings → Variables and Secrets**.

| Variable | What it does |
|---|---|
| `LEAD_FORWARD_URL` | Where service requests are delivered, for example a Formspree endpoint such as `https://formspree.io/f/xxxxxxxx`. **Until this is set, the form tells customers that online requests aren't connected yet.** |
| `PUBLIC_PHONE` | Optional. A phone number shown on the form's error pages so a customer can call instead. |

## Go-live checklist

1. **Phone and email.** Done: (866) 627-7889 and Support@RestaurantRepairUSA.com, set in `site.json`.
2. **Service area.** Done: Broward, Palm Beach and Martin counties.
3. **Indexing.** The home page is indexable (no `noindex`), and `npm run check` keeps it that way only while the phone and email are valid.
4. **Address.** There is no street address on the site. `areaServed` lists the counties, which is right for a business that goes to its customers. If customers can visit a location, add its address to the JSON-LD and footer.
5. **Google Business Profile.** Use exactly the same name, phone and service area as the site.
6. **Google Search Console.** Verify the domain and submit `https://restaurantrepairfl.com/sitemap.xml`.
7. **RestaurantRepairUSA.com** isn't linked yet: on 14 Dec 2026 the bare domain failed its HTTPS certificate check and `www` didn't resolve. Once it serves a valid HTTPS page, set `website` in `site.json`, add the footer link back and run `npm run sync`.

## Checks

```sh
npm install
npm run check   # titles ≤ 60, descriptions ≤ 160, valid JSON-LD, FAQ markup = visible FAQ, local links exist, img alt/size, pages in sync with site.json
npx wrangler deploy --dry-run
npm run dev     # local preview at http://localhost:8787
```
