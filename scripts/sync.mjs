// Writes the contact details and service area from site.json into ./public.
// Run: npm run sync
//
// Markers in the HTML:
//   <a data-contact="phone" href="…">              href becomes tel:+1XXXXXXXXXX
//   <a data-contact="email" data-subject="…" href="…">  href becomes a mailto: with that subject and a request template
//   <a data-contact="website" href="…">            href becomes the main company website
//   <span data-contact-text="phone|email|website">…</span>  text becomes the phone number, email or website label
//   <span data-area="counties">…</span>             text becomes "Broward, Palm Beach and Martin counties"
//   LocalBusiness JSON-LD                           telephone, email, sameAs (website) and areaServed (also on Service nodes)
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = fileURLToPath(new URL('../', import.meta.url));
export const publicDir = join(repo, 'public');

export function loadSite() {
  return JSON.parse(readFileSync(join(repo, 'site.json'), 'utf8'));
}

export function htmlFiles(dir = publicDir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return p.endsWith('.html') ? [p] : [];
  });
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function phoneParts(phone) {
  const digits = String(phone || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  if (digits.length !== 10) return null;
  return {
    display: `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`,
    tel: `+1${digits}`,
    schema: `+1-${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`,
  };
}

export const emailOk = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''));

export function countiesText(site) {
  const c = site.counties;
  const list = c.length > 1 ? `${c.slice(0, -1).join(', ')} and ${c[c.length - 1]}` : c[0];
  return `${list} ${c.length > 1 ? 'counties' : 'County'}`;
}

const EMAIL_BODY = [
  'Name:',
  'Business:',
  'Phone:',
  'City or ZIP:',
  'Equipment (ice machine, walk-in cooler or walk-in freezer):',
  'Make and model:',
  "What's happening:",
  '',
].join('\r\n');

export function syncHtml(html, site) {
  const phone = phoneParts(site.phone);
  const email = emailOk(site.email) ? site.email.trim() : '';

  const website = /^https:\/\/[^\s"]+$/.test(site.website || '') ? site.website : '';

  let out = html.replace(/<a\b[^>]*\bdata-contact="(phone|email|website)"[^>]*>/g, (tag, kind) => {
    let href;
    if (kind === 'phone') href = phone ? `tel:${phone.tel}` : '#contact-not-set';
    else if (kind === 'website') href = website || '#contact-not-set';
    else {
      const subject = (tag.match(/\bdata-subject="([^"]*)"/) || [])[1] || 'Service request';
      href = email
        ? `mailto:${email}?subject=${encodeURIComponent(subject.replace(/&amp;/g, '&'))}&amp;body=${encodeURIComponent(EMAIL_BODY)}`
        : '#contact-not-set';
    }
    return tag.replace(/\shref="[^"]*"/, ` href="${href}"`);
  });

  out = out.replace(/(<span\b[^>]*\bdata-contact-text="(phone|email|website)"[^>]*>)[\s\S]*?(<\/span>)/g, (m, open, kind, close) => {
    const text = kind === 'phone' ? (phone ? phone.display : 'Phone not set')
      : kind === 'email' ? (email || 'Email not set')
      : (site.websiteLabel || website || 'Website not set');
    return open + esc(text) + close;
  });

  out = out.replace(/(<span\b[^>]*\bdata-area="counties"[^>]*>)[\s\S]*?(<\/span>)/g, (m, open, close) => open + esc(countiesText(site)) + close);

  out = out.replace(/(<script type="application\/ld\+json">\n)([\s\S]*?)(\n<\/script>)/g, (m, open, json, close) => {
    const data = JSON.parse(json);
    const nodes = data['@graph'] || [data];
    const area = site.counties.map((c) => ({ '@type': 'AdministrativeArea', name: `${c} County, ${site.state}` }));
    for (const node of nodes) {
      if (node['@type'] === 'LocalBusiness') {
        if (phone) node.telephone = phone.schema; else delete node.telephone;
        if (email) node.email = email; else delete node.email;
        if (website) node.sameAs = [website]; else delete node.sameAs;
      }
      if ('areaServed' in node) node.areaServed = area;
    }
    return open + JSON.stringify(data, null, 2) + close;
  });

  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const site = loadSite();
  let changed = 0;
  for (const file of htmlFiles()) {
    const html = readFileSync(file, 'utf8');
    const next = syncHtml(html, site);
    if (next !== html) { writeFileSync(file, next); changed++; console.log(`updated ${file.slice(publicDir.length + 1)}`); }
  }
  if (!phoneParts(site.phone)) console.log('NOTE phone is not set in site.json');
  if (!emailOk(site.email)) console.log('NOTE email is not set in site.json');
  console.log(changed ? `${changed} file(s) updated.` : 'Already in sync.');
}
