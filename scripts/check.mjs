// Pre-push checks for ./public. Run: npm run check
// Fails on: title over 60 or description over 160 characters, invalid JSON-LD,
// FAQPage markup that doesn't match the visible FAQ, a local link or asset that
// doesn't exist, an <img> without alt/width/height.
// a page that is out of sync with site.json (run `npm run sync`), and an
// indexable page without a real phone number and email.
// Warns while the home page is still noindex (pre-launch).
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { loadSite, syncHtml, phoneParts, emailOk } from './sync.mjs';

const root = new URL('../public/', import.meta.url).pathname;
const fails = [];
const warns = [];
const site = loadSite();
const contactSet = Boolean(phoneParts(site.phone)) && emailOk(site.email);
if (site.phone && !phoneParts(site.phone)) fails.push(`site.json: phone "${site.phone}" is not a 10-digit US number`);
if (site.email && !emailOk(site.email)) fails.push(`site.json: email "${site.email}" doesn't look like an email address`);

const decode = (s) => s
  .replace(/<[^>]+>/g, '')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, ' ').trim();

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return p.endsWith('.html') ? [p] : [];
  });
}

function localTarget(ref) {
  const path = ref.split('#')[0].split('?')[0];
  if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/api/')) return null;
  const file = join(root, path);
  if (path.endsWith('/')) return join(file, 'index.html');
  return file;
}

for (const file of htmlFiles(root)) {
  const page = relative(root, file);
  const html = readFileSync(file, 'utf8');

  if (syncHtml(html, site) !== html) fails.push(`${page}: out of sync with site.json (run npm run sync)`);
  const indexable = !/<meta name="robots" content="noindex/.test(html);
  if (indexable && /data-contact=/.test(html) && !contactSet) fails.push(`${page}: indexable, but site.json has no valid phone and email`);

  const title = decode((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
  if (!title) fails.push(`${page}: no <title>`);
  else if (title.length > 60) fails.push(`${page}: title is ${title.length} characters (max 60)`);

  const desc = html.match(/<meta name="description" content="([^"]*)"/);
  if (desc && decode(desc[1]).length > 160) fails.push(`${page}: description is ${decode(desc[1]).length} characters (max 160)`);

  if (page === 'index.html') {
    if (!desc) fails.push('index.html: no meta description');
    if (!indexable) warns.push(`index.html is noindex (pre-launch).${contactSet ? ' Phone and email are set: remove the tag to launch.' : ' Set phone and email in site.json first.'}`);
    if (!/<link rel="canonical" href="https:\/\/restaurantrepairfl\.com\/">/.test(html)) fails.push('index.html: canonical is not https://restaurantrepairfl.com/');
  }

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try { data = JSON.parse(m[1]); } catch (e) { fails.push(`${page}: invalid JSON-LD (${e.message})`); continue; }
    const faq = (data['@graph'] || [data]).find((n) => n['@type'] === 'FAQPage');
    if (faq) {
      const visible = [...html.matchAll(/<details>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g)]
        .map((d) => [decode(d[1]), decode(d[2])]);
      const marked = faq.mainEntity.map((q) => [q.name, q.acceptedAnswer.text]);
      if (JSON.stringify(visible) !== JSON.stringify(marked)) fails.push(`${page}: FAQPage JSON-LD doesn't match the visible FAQ`);
    }
  }

  const refs = [...html.matchAll(/\s(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const m of html.matchAll(/\s(?:srcset|imagesrcset)="([^"]+)"/g)) refs.push(...m[1].split(',').map((c) => c.trim().split(/\s+/)[0]));
  for (const ref of refs) {
    const target = localTarget(ref);
    if (target && !existsSync(target)) fails.push(`${page}: ${ref} doesn't exist in ./public`);
  }
  for (const m of html.matchAll(/content="https:\/\/restaurantrepairfl\.com(\/img\/[^"]+)"/g)) {
    if (!existsSync(join(root, m[1]))) fails.push(`${page}: ${m[1]} (og/meta image) doesn't exist in ./public`);
  }

  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    for (const attr of ['alt=', 'width=', 'height=']) {
      if (!m[0].includes(attr)) fails.push(`${page}: <img> without ${attr.slice(0, -1)}: ${m[0].slice(0, 80)}`);
    }
  }
}

for (const w of warns) console.log(`WARN ${w}`);
for (const f of fails) console.log(`FAIL ${f}`);
console.log(fails.length ? `\n${fails.length} failure(s)` : 'All checks passed.');
process.exit(fails.length ? 1 : 0);
