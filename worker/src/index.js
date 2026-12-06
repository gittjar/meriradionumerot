const TRAFICOM_API_BASE_URL = 'https://opendata.traficom.fi';
const ALLOWED_ORIGINS = new Set([
  'http://localhost:4200',
  'http://127.0.0.1:4200',
  'https://boatcaptain.web.app',
  'https://boatcaptain.firebaseapp.com'
]);

function isAllowedPath(pathname) {
  return pathname === '/api/v13/Alusrekisteri'
    || /^\/api\/v13\/Alusrekisteri\(\d+\)$/.test(pathname);
}

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Accept, Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

export default {
  async fetch(request) {
    const requestUrl = new URL(request.url);
    const origin = request.headers.get('Origin');

    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return new Response('Origin not allowed', { status: 403 });
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin)
      });
    }

    if (request.method !== 'GET') {
      return new Response('Method not allowed', {
        status: 405,
        headers: { Allow: 'GET, OPTIONS' }
      });
    }

    if (!isAllowedPath(requestUrl.pathname)) {
      return new Response('Not found', { status: 404 });
    }

    const upstreamUrl = new URL(requestUrl.pathname, TRAFICOM_API_BASE_URL);
    upstreamUrl.search = requestUrl.search;

    const upstreamResponse = await fetch(upstreamUrl, {
      headers: { Accept: 'application/json' }
    });
    const headers = new Headers(upstreamResponse.headers);

    for (const [name, value] of Object.entries(corsHeaders(origin))) {
      headers.set(name, value);
    }

    return new Response(upstreamResponse.body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers
    });
  }
};
