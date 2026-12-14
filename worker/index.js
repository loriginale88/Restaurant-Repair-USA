// restaurantrepairfl.com → www.restaurantrepairusa.com
//
// Restaurant Repair USA's main site is www.restaurantrepairusa.com. This
// Worker answers every request to restaurantrepairfl.com (and www., and the
// workers.dev address) with a permanent 301 redirect there, keeping any query
// string (ad tracking tags survive the hop). The old one-page site in ./public
// is kept in the repo for reference but is no longer deployed.

const MAIN = 'https://www.restaurantrepairusa.com';

// Old paths that have a closer match than the home page.
const PATHS = [
  { from: '/request-service', to: '/contact/' },
  { from: '/api/request-service', to: '/contact/' },
];

export default {
  fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const match = PATHS.find((p) => path === p.from || path.startsWith(`${p.from}/`));
    const target = `${MAIN}${match ? match.to : '/'}${url.search}`;
    return new Response(null, {
      status: 301,
      headers: {
        location: target,
        'cache-control': 'public, max-age=86400',
      },
    });
  },
};
