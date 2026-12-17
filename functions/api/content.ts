import {
  EdgeEnv,
  getEffectiveEdgeEmailConfig,
  getKvBinding,
  isAuthorizedAdminRequest
} from '../../shared/emailCore';

function corsResponse(body: any, status = 200): Response {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-email'
  };

  if (status === 204 || body === null) {
    return new Response(null, { status: 204, headers });
  }

  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...headers
    }
  });
}

export async function onRequestOptions() {
  return corsResponse(null, 204);
}

export async function onRequestGet(context: { request: Request; env: EdgeEnv }) {
  try {
    const kv = getKvBinding(context.env);
    let storedSettings: Record<string, string> = {};

    if (kv) {
      try {
        const raw = await kv.get('site_settings');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            storedSettings = parsed;
          }
        }
      } catch {}
    }

    // Never expose secret keys publicly on GET /api/content
    const safeSettings = { ...storedSettings };
    delete safeSettings.resend_api_key;

    const { status: emailConfig } = await getEffectiveEdgeEmailConfig(
      context.env,
      'cloudflare-pages'
    );

    return corsResponse({
      settings: safeSettings,
      emailConfig
    });
  } catch (err: any) {
    return corsResponse(
      { error: 'Failed to inspect settings', details: err?.message || String(err) },
      500
    );
  }
}

export async function onRequestPut(context: { request: Request; env: EdgeEnv }) {
  try {
    const auth = isAuthorizedAdminRequest(context.request);
    if (!auth.ok) {
      return corsResponse({ error: 'Unauthorized administrator request.' }, 401);
    }

    let body: any = {};
    try {
      body = await context.request.json();
    } catch {
      return corsResponse({ error: 'Invalid JSON settings payload.' }, 400);
    }

    const incoming = body?.settings;
    if (!incoming || typeof incoming !== 'object') {
      return corsResponse({ error: 'Missing settings object in payload.' }, 400);
    }

    const kv = getKvBinding(context.env);
    const hasResendUpdate = 'resend_api_key' in incoming;
    const cleanResendKey = hasResendUpdate ? String(incoming.resend_api_key || '').trim() : '';

    // Separate secret key from general CMS settings
    const publicSettings: Record<string, string> = {};
    for (const [k, v] of Object.entries(incoming)) {
      if (k !== 'resend_api_key') {
        publicSettings[k] = String(v ?? '');
      }
    }

    if (kv) {
      if (Object.keys(publicSettings).length > 0) {
        let existing: Record<string, string> = {};
        try {
          const raw = await kv.get('site_settings');
          if (raw) existing = JSON.parse(raw);
        } catch {}
        await kv.put('site_settings', JSON.stringify({ ...existing, ...publicSettings }));
      }

      if (hasResendUpdate) {
        if (cleanResendKey) {
          await kv.put('secret:resend_api_key', cleanResendKey);
        } else {
          await kv.delete('secret:resend_api_key');
        }
      }

      const { status: emailConfig } = await getEffectiveEdgeEmailConfig(
        context.env,
        'cloudflare-pages'
      );

      return corsResponse({
        success: true,
        persisted: true,
        message: 'Settings saved permanently to Cloudflare KV storage.',
        emailConfig
      });
    }

    // No KV binding on Cloudflare Pages: do NOT pretend ephemeral saves persisted!
    const { status: emailConfig } = await getEffectiveEdgeEmailConfig(
      context.env,
      'cloudflare-pages'
    );

    if (hasResendUpdate) {
      if (emailConfig.persistenceMode === 'env-secret' && !cleanResendKey) {
        return corsResponse({
          success: true,
          persisted: true,
          message: 'RESEND_API_KEY is active via Cloudflare Environment Variables.',
          emailConfig
        });
      }

      return corsResponse(
        {
          success: false,
          persisted: false,
          requiresCloudflareEnvOrKv: true,
          error:
            'Cloudflare Pages has no persistent database or KV namespace attached. To keep your Resend API key active permanently, add RESEND_API_KEY in Cloudflare Dashboard -> Workers & Pages -> Settings -> Variables and Secrets (and redeploy), or bind a KV namespace named INQUIRIES_KV.',
          emailConfig
        },
        422
      );
    }

    return corsResponse(
      {
        success: false,
        persisted: false,
        requiresCloudflareEnvOrKv: true,
        error:
          'Cloudflare KV storage (INQUIRIES_KV) is not bound yet, so server-side content changes cannot be persisted on edge.',
        emailConfig
      },
      422
    );
  } catch (err: any) {
    return corsResponse(
      { error: 'Failed to update settings.', details: err?.message || String(err) },
      500
    );
  }
}
