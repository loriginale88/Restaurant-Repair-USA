# Rules for this repo (restaurantrepairfl.com)

**restaurantrepairfl.com is a redirect.** The owner made https://www.restaurantrepairusa.com the main site (the `FL-Restaurant-Repair-…` repo). `worker/index.js` answers every request with a 301 there; don't add pages or content here. `public/`, `site.json` and `brand/` are kept only as the source of the brand kit and the old landing page.

Restaurant Repair USA sells and services commercial ice machines, blast freezers, gelato equipment, wine coolers, walk-in coolers and freezers, and commercial coolers and freezers, and also repairs kitchen exhaust hoods. Customers are restaurants, bakeries, hotels and country clubs.
## Confirmed facts
- Name: Restaurant Repair USA. Main domain: www.restaurantrepairusa.com; restaurantrepairfl.com redirects to it.
- Service area: Broward, Palm Beach and Martin counties, Florida.
- Spanish is spoken (se habla español): confirmed by the owner.
- Contact: (866) 627-7889 and Support@RestaurantRepairUSA.com, phone and email only for now (no web form). Contact details live in `site.json`; never type them into a page by hand. Run `npm run sync`.
- Brand: "Restaurant Repair USA", tagline "Commercial Food & Beverage Equipment", "Sales • Parts • Service", "Keeping Your Kitchen Running." Colours and logo files are in `brand/README.md`. Don't add ® in text.
- Services in the owner's own materials: ice machines; walk-in coolers and freezers; refrigeration and freezing; blast freezers and chillers; gelato machines; wine coolers; refrigerated showcases; combi ovens; cooking equipment; beverage systems; HVAC/R systems; preventive maintenance programs with a PM service tag on each unit; new and refurbished equipment sales; OEM and aftermarket parts; installation, repair and maintenance; HVAC/R, electrical and mechanical. The owner also named kitchen exhaust hood repair.

## Facts and claims
- Use only business facts the owner has confirmed. Never invent a phone number, address, license number, years in business, review, client name, price or response time.
- Don't write "authorized", "certified", "licensed", "insured", "24/7", "same-day" or "guaranteed" unless the owner has confirmed it.
- No manufacturer names, logos or emblems anywhere on the site, in copy, images or structured data. Use generic equipment names ("combi ovens", not a brand). This is the owner's rule.
- Hood work: say "exhaust hood repair". Don't mention grease-duct cleaning or fire-suppression work unless the owner confirms the business does them, because they are separately licensed trades.
- Technical statements (temperatures, ratings, cleaning intervals) must be accurate and general, such as the FDA Food Code's 41°F cold-holding limit or AHRI's 90°F air / 70°F water ice machine rating conditions.
- This repo is separate from every other project. Don't reuse names, phone numbers, addresses, service areas or copy from other sites.

## SEO rules
- Titles are 60 characters or fewer. Meta descriptions are 160 or fewer. Each page has one H1.
- Canonical URLs use `https://restaurantrepairfl.com/` with a trailing slash.
- JSON-LD uses one `@graph` per page, and the business node is `https://restaurantrepairfl.com/#business`. `FAQPage` markup must match the visible FAQ word for word.
- Every `<img>` has `alt`, `width` and `height`. Self-host fonts and images; add no third-party scripts without the owner's approval.
- Each new service or city page gets its own title, H1, unique copy, a link from the home page, and an entry in `public/sitemap.xml`.

## Workflow
- Run `npm run check` and `npx wrangler deploy --dry-run` before every push.
- `main` deploys to production through Cloudflare. Push to `main` only for small changes the owner asked for; otherwise use a branch, which gets its own preview URL.
- Keep the README's go-live checklist current.
