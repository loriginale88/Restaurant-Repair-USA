// Restaurant Repair USA (restaurantrepairfl.com)
//
// Every page is a static file in ./public, served by Workers static assets.
// This script runs only for /api/* (assets.run_worker_first in wrangler.jsonc):
// it receives the service request form and forwards it to LEAD_FORWARD_URL
// (a Formspree endpoint, or any URL that accepts a form POST).
//
// Settings (wrangler.jsonc "vars", or the Worker's Settings > Variables):
//   LEAD_FORWARD_URL  where requests are delivered. Unset = the form says
//                     online requests aren't connected yet.
//   PUBLIC_PHONE      optional; shown on error pages so a customer can call.

const SERVICES = {
  'ice-repair': 'Ice machine repair',
  'ice-cleaning': 'Ice machine cleaning & sanitizing',
  'ice-sales': 'New ice machine',
  'walkin-pm': 'Walk-in preventive maintenance',
  'walkin-repair': 'Walk-in cooler or freezer repair',
  other: 'Something else',
};

const FIELDS = {
  name: { label: 'name', max: 100 },
  business: { label: 'business name', max: 120 },
  phone: { label: 'phone number', max: 30 },
  email: { label: 'email address', max: 254 },
  city: { label: 'city or ZIP code', max: 80 },
  service: { label: 'service', max: 40 },
  model: { label: 'make and model', max: 120 },
  message: { label: 'description', max: 2000 },
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '');

    if (path === '/api/request-service') {
      if (request.method === 'POST') return handleServiceRequest(request, env, url);
      return redirect(url, '/#request-service');
    }
    return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  },
};

async function handleServiceRequest(request, env, url) {
  const type = request.headers.get('content-type') || '';
  if (!type.includes('application/x-www-form-urlencoded') && !type.includes('multipart/form-data')) {
    return page(env, 415, 'We couldn’t read that request', ['Please send the form from the website.']);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return page(env, 400, 'We couldn’t read that request', ['Please go back and send the form again.']);
  }

  const read = (key) => {
    const value = form.get(key);
    return typeof value === 'string' ? value.trim() : '';
  };

  // Honeypot: people never see this field. Bots that fill it get the normal
  // success page and nothing is sent.
  if (read('website')) return redirect(url, '/request-service/sent/');

  const data = {};
  for (const key of Object.keys(FIELDS)) data[key] = read(key);

  const errors = [];
  if (!data.name) errors.push('Enter your name.');
  if (!data.business) errors.push('Enter the business name.');
  const digits = data.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) errors.push('Enter a phone number we can call, including the area code.');
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.push('Check the email address, or leave it blank.');
  if (!data.city) errors.push('Enter the city or ZIP code where the equipment is.');
  if (!Object.hasOwn(SERVICES, data.service)) errors.push('Choose what you need help with.');
  for (const [key, { label, max }] of Object.entries(FIELDS)) {
    if (data[key].length > max) errors.push(`Shorten the ${label} to ${max} characters or fewer.`);
  }
  if (errors.length) return page(env, 422, 'Please check the form', errors, { back: true });

  if (!env.LEAD_FORWARD_URL) {
    console.warn('service request not sent: LEAD_FORWARD_URL is not set');
    return page(env, 503, 'Online requests aren’t connected yet', [
      'Your request was not sent. Please try again later.',
    ], { back: true });
  }

  const service = SERVICES[data.service];
  const out = new FormData();
  out.append('_subject', `Service request: ${service} (${data.business})`);
  out.append('Service', service);
  out.append('Name', data.name);
  out.append('Business', data.business);
  out.append('Phone', data.phone);
  if (data.email) out.append('email', data.email); // Formspree uses "email" as the reply-to address
  out.append('City or ZIP', data.city);
  if (data.model) out.append('Make and model', data.model);
  if (data.message) out.append('Details', data.message);
  out.append('Page', 'https://restaurantrepairfl.com/');

  let delivered = false;
  try {
    const res = await fetch(env.LEAD_FORWARD_URL, {
      method: 'POST',
      body: out,
      headers: { accept: 'application/json' },
    });
    delivered = res.ok;
    if (!res.ok) console.error('service request forward failed', res.status);
  } catch (err) {
    console.error('service request forward error', String(err));
  }

  if (!delivered) {
    return page(env, 502, 'Your request didn’t go through', [
      'Something went wrong on our side and your request was not sent. Please try again in a few minutes.',
    ], { back: true });
  }

  console.log('service request delivered', data.service);
  return redirect(url, '/request-service/sent/');
}

function redirect(url, to) {
  return new Response(null, { status: 303, headers: { location: new URL(to, url).toString() } });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function page(env, status, title, lines, { back = false } = {}) {
  const phone = typeof env.PUBLIC_PHONE === 'string' ? env.PUBLIC_PHONE.trim() : '';
  const digits = phone.replace(/[^\d+]/g, '');
  const tel = /^\d{10}$/.test(digits) ? `+1${digits}` : digits;
  const items = lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('');
  const call = phone
    ? `<p>You can also call us at <a href="tel:${escapeHtml(tel)}" style="color:#9fd6f2">${escapeHtml(phone)}</a>.</p>`
    : '';
  const backLink = back
    ? '<a class="btn btn--signal" href="/#request-service" onclick="if(history.length>1){history.back();return false}">Back to the form</a>'
    : '<a class="btn btn--signal" href="/">Back to the home page</a>';

  const html = `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} | Restaurant Repair USA</title>
<meta name="robots" content="noindex">
<link rel="stylesheet" href="/css/site.css">
<link rel="icon" href="/img/favicon.svg" type="image/svg+xml">
</head>
<body class="simple">
<div class="hero">
  <div class="shell site-header__bar">
    <a class="brand" href="/"><img class="brand__mark" src="/img/favicon.svg" alt="" width="38" height="38"><span class="brand__text"><span class="brand__name">Restaurant Repair USA</span><span class="brand__region">South Florida</span></span></a>
  </div>
  <main class="shell simple__body">
    <p class="eyebrow">Service request</p>
    <h1>${escapeHtml(title)}</h1>
    <ul>${items}</ul>
    ${call}
    <div class="hero__actions">${backLink}</div>
  </main>
</div>
</body>
</html>`;

  return new Response(html, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
    },
  });
}
