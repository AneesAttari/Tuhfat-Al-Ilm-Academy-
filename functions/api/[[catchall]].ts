/**
 * Cloudflare Pages Function: Universal fallback for unknown /api/* routes.
 * Handles CORS preflight cleanly and returns honest 404 JSON instead of
 * faking 200 OK on unimplemented endpoints.
 */
export async function onRequest(context: any) {
  const method = (context.request.method || 'GET').toUpperCase();
  const headers: Record<string, string> = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-email'
  };

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers });
  }

  const url = new URL(context.request.url);
  if (url.pathname === '/api/health') {
    return new Response(
      JSON.stringify({
        status: 'ok',
        academy: 'Tuhfat Al-Ilm Academy',
        runtime: 'cloudflare-pages',
        timestamp: new Date().toISOString()
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers }
      }
    );
  }

  return new Response(
    JSON.stringify({
      error: `API endpoint not found on Cloudflare Pages: ${method} ${url.pathname}`,
      success: false
    }),
    {
      status: 404,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        ...headers
      }
    }
  );
}
