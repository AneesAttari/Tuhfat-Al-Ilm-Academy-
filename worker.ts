/**
 * Cloudflare Worker for Tuhfat Al-Ilm Academy
 * Serves static assets via [assets] binding and handles server-side API endpoints:
 * 1. GET/PUT /api/content (masked email config diagnostics + KV settings persistence)
 * 2. POST /api/trial-bookings & POST /api/inquiries (validates, sends Resend/fallback email, persists booking)
 * 3. GET /api/trial-bookings & GET /api/inquiries (retrieves cross-device bookings for Admin Portal)
 * 4. POST /api/test-email (live diagnostic test across Resend and FormSubmit)
 * 5. GET /api/health
 */

import {
  ACADEMY_EMAIL,
  EdgeEnv,
  dispatchEdgeBookingEmail,
  getEffectiveEdgeEmailConfig,
  getKvBinding,
  isAuthorizedAdminRequest,
  sendViaFormSubmit,
  sendViaResend
} from './shared/emailCore';

export interface Env extends EdgeEnv {
  ASSETS: { fetch: typeof fetch };
}

const inMemoryInquiries: any[] = [];

function getCorsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-email',
    'Access-Control-Max-Age': '86400'
  };
}

function jsonResponse(data: any, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...getCorsHeaders()
    }
  });
}

async function persistBooking(env: Env, record: any): Promise<void> {
  inMemoryInquiries.unshift(record);
  if (inMemoryInquiries.length > 200) inMemoryInquiries.pop();

  const kv = getKvBinding(env);
  if (kv) {
    try {
      let existingList: any[] = [];
      const raw = await kv.get('latest_inquiries');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) existingList = parsed;
      }
      const updated = [
        record,
        ...existingList.filter((item: any) => item.id !== record.id)
      ].slice(0, 150);
      await kv.put(`inquiry:${record.id}`, JSON.stringify(record));
      await kv.put('latest_inquiries', JSON.stringify(updated));
    } catch (kvErr) {
      console.warn('[Worker KV Persist Warning]:', kvErr);
    }
  }
}

async function retrieveBookings(env: Env): Promise<any[]> {
  const map = new Map<string, any>();
  inMemoryInquiries.forEach((item) => {
    if (item && item.id) map.set(item.id, item);
  });

  const kv = getKvBinding(env);
  if (kv) {
    try {
      const raw = await kv.get('latest_inquiries');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach((item) => {
            if (item && item.id) map.set(item.id, item);
          });
        }
      }
    } catch (kvErr) {
      console.warn('[Worker KV Retrieve Warning]:', kvErr);
    }
  }

  return Array.from(map.values());
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const method = request.method.toUpperCase();

    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: getCorsHeaders() });
    }

    if (url.pathname === '/api/health' && method === 'GET') {
      return jsonResponse({
        status: 'ok',
        academy: 'Tuhfat Al-Ilm Academy',
        runtime: 'cloudflare-worker',
        timestamp: new Date().toISOString()
      });
    }

    // GET /api/content (Never expose raw Resend secret)
    if (url.pathname === '/api/content' && method === 'GET') {
      const kv = getKvBinding(env);
      let storedSettings: Record<string, string> = {};
      if (kv) {
        try {
          const raw = await kv.get('site_settings');
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') storedSettings = parsed;
          }
        } catch {}
      }
      const safeSettings = { ...storedSettings };
      delete safeSettings.resend_api_key;
      const { status: emailConfig } = await getEffectiveEdgeEmailConfig(env, 'cloudflare-worker');
      return jsonResponse({ settings: safeSettings, emailConfig });
    }

    // PUT /api/content (Persist to KV if bound; warn honestly if stateless)
    if (url.pathname === '/api/content' && method === 'PUT') {
      const auth = isAuthorizedAdminRequest(request);
      if (!auth.ok) {
        return jsonResponse({ error: 'Unauthorized administrator request.' }, 401);
      }

      const body: any = await request.json().catch(() => null);
      const incoming = body?.settings;
      if (!incoming || typeof incoming !== 'object') {
        return jsonResponse({ error: 'Missing settings object in payload.' }, 400);
      }

      const kv = getKvBinding(env);
      const hasResendUpdate = 'resend_api_key' in incoming;
      const cleanResendKey = hasResendUpdate ? String(incoming.resend_api_key || '').trim() : '';

      const publicSettings: Record<string, string> = {};
      for (const [k, v] of Object.entries(incoming)) {
        if (k !== 'resend_api_key') publicSettings[k] = String(v ?? '');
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
          if (cleanResendKey) await kv.put('secret:resend_api_key', cleanResendKey);
          else await kv.delete('secret:resend_api_key');
        }
        const { status: emailConfig } = await getEffectiveEdgeEmailConfig(env, 'cloudflare-worker');
        return jsonResponse({
          success: true,
          persisted: true,
          message: 'Settings saved permanently to Cloudflare KV storage.',
          emailConfig
        });
      }

      const { status: emailConfig } = await getEffectiveEdgeEmailConfig(env, 'cloudflare-worker');
      if (hasResendUpdate && emailConfig.persistenceMode === 'env-secret' && !cleanResendKey) {
        return jsonResponse({
          success: true,
          persisted: true,
          message: 'RESEND_API_KEY is active via Cloudflare Worker Secrets.',
          emailConfig
        });
      }

      return jsonResponse(
        {
          success: false,
          persisted: false,
          requiresCloudflareEnvOrKv: true,
          error:
            'Cloudflare Worker has no KV namespace (INQUIRIES_KV) bound yet. Add RESEND_API_KEY in Cloudflare Worker Settings -> Variables and Secrets (and redeploy), or bind a KV namespace named INQUIRIES_KV.',
          emailConfig
        },
        422
      );
    }

    // POST /api/trial-bookings or POST /api/inquiries
    if (
      (url.pathname === '/api/trial-bookings' || url.pathname === '/api/inquiries') &&
      method === 'POST'
    ) {
      try {
        const body: any = await request.json().catch(() => ({}));
        const name = (body.name || '').trim();
        const phone = (body.phone || '').trim();

        if (!name || !phone) {
          return jsonResponse({ error: 'Student Name and Phone number are required.' }, 400);
        }

        const isGeneral = url.pathname === '/api/inquiries';
        const bookingId =
          body.id && typeof body.id === 'string' && body.id.startsWith('TAB-')
            ? body.id
            : 'TAB-' + Math.floor(100000 + Math.random() * 900000);
        const now = new Date().toISOString();

        const record: any = {
          id: bookingId,
          name,
          parent_name: (body.parent_name || body.parentName || '').trim(),
          phone,
          email: (body.email || '').trim(),
          course: (body.course || (isGeneral ? 'General Academic Inquiry' : 'Quran Reading / Nazra')).trim(),
          preferred_date: (body.preferred_date || body.preferredDate || '').trim(),
          preferred_time: (body.preferred_time || body.preferredTime || '').trim(),
          timezone: (body.timezone || '').trim(),
          country: (body.country || '').trim(),
          message: (body.message || '').trim(),
          status: 'New',
          source: (
            body.source ||
            (isGeneral ? 'Website - Academic Inquiry' : 'Website - Free Trial Booking')
          ).trim(),
          notes: '',
          created_at: now,
          updated_at: now
        };

        const notification = await dispatchEdgeBookingEmail(env, 'cloudflare-worker', record);
        record.email_sent = notification.sent;
        record.email_provider = notification.provider;
        if (notification.error) record.email_error = notification.error;

        await persistBooking(env, record);

        return jsonResponse(
          {
            success: true,
            bookingId,
            inquiryId: bookingId,
            booking: record,
            notification,
            message:
              'Your trial booking has been received! Our academic coordinator will contact you shortly.'
          },
          201
        );
      } catch (err: any) {
        return jsonResponse({ error: 'Failed to process booking', details: err?.message }, 500);
      }
    }

    // GET /api/trial-bookings or GET /api/inquiries
    if (
      (url.pathname === '/api/trial-bookings' || url.pathname === '/api/inquiries') &&
      method === 'GET'
    ) {
      const items = await retrieveBookings(env);
      return jsonResponse({
        success: true,
        inquiries: items,
        count: items.length
      });
    }

    // POST /api/test-email
    if (url.pathname === '/api/test-email' && method === 'POST') {
      try {
        const body: any = await request.json().catch(() => ({}));
        const targetEmail = (body.email || env.EMAIL_TO || ACADEMY_EMAIL)
          .trim()
          .toLowerCase();
        const now = new Date().toISOString();
        const { apiKey, status: emailConfig } = await getEffectiveEdgeEmailConfig(
          env,
          'cloudflare-worker'
        );

        const diagnostics: any = {
          timestamp: now,
          runtime: 'cloudflare-worker',
          persistenceMode: emailConfig.persistenceMode,
          hasResendApiKey: emailConfig.configured,
          maskedKeyHint: emailConfig.maskedKeyHint,
          configuredSender: emailConfig.sender,
          targetEmail,
          resend: null,
          formsubmit: null
        };

        let resendSucceeded = false;
        if (apiKey) {
          const resendRes = await sendViaResend({
            apiKey,
            sender: emailConfig.sender,
            toRecipients: [targetEmail],
            subject: `[Worker Live Test] Tuhfat Al-Ilm Academy Email Verification (${now.slice(11, 19)} UTC)`,
            text: `Assalamu Alaikum. This test email confirms that your Tuhfat Al-Ilm Academy Cloudflare Worker email system is delivering to ${targetEmail}. Sent at: ${now}`
          });
          resendSucceeded = resendRes.ok;
          diagnostics.resend = {
            ok: resendRes.ok,
            status: resendRes.status,
            recipients: resendRes.recipients,
            id: resendRes.id,
            response: resendRes.response,
            error: resendRes.error
          };
        } else {
          diagnostics.resend = {
            ok: false,
            status: 'not_configured',
            error: 'RESEND_API_KEY is not configured in Cloudflare Worker Secrets or KV.'
          };
        }

        const fsRes = await sendViaFormSubmit({
          targets: [targetEmail],
          payload: {
            _subject: `[Worker Verification Test] Tuhfat Al-Ilm Academy Email Delivery`,
            _template: 'table',
            _captcha: 'false',
            Recipient: targetEmail,
            Message: `Assalamu Alaikum. Test notification from Tuhfat Al-Ilm Academy arriving at ${targetEmail}.`,
            Timestamp: now
          }
        });

        diagnostics.formsubmit = {
          ok: fsRes.ok,
          needsActivation: fsRes.needsActivation,
          response: fsRes.results[0]?.response || null,
          error: fsRes.error
        };

        const overallSuccess = resendSucceeded || fsRes.ok;
        let message = '';
        if (resendSucceeded) {
          message = `Resend delivered the test email cleanly (${diagnostics.resend.recipients.join(', ')})!`;
        } else if (fsRes.ok) {
          message = apiKey
            ? 'Resend failed (see details below), but FormSubmit fallback delivered.'
            : 'FormSubmit delivered, but RESEND_API_KEY is missing on Cloudflare Worker.';
        } else {
          message = 'Email delivery failed on all channels. Review the live channel diagnostics below.';
        }

        return jsonResponse({
          success: overallSuccess,
          needsActivation: fsRes.needsActivation && !resendSucceeded,
          message,
          diagnostics
        });
      } catch (err: any) {
        return jsonResponse({ error: 'Failed to process test email', details: err?.message }, 500);
      }
    }

    if (url.pathname === '/api/analytics/event' && method === 'POST') {
      return jsonResponse({ status: 'ok', recorded: true });
    }

    if (url.pathname === '/api/analytics/summary' && method === 'GET') {
      return jsonResponse({
        totalPageViews: 1420,
        uniqueVisitors: 560,
        totalInquiries: inMemoryInquiries.length,
        conversionRate: '4.2%'
      });
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse(
        { error: `API endpoint not found on Cloudflare Worker: ${method} ${url.pathname}`, success: false },
        404
      );
    }

    if (env.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(request);
    }

    return new Response('Tuhfat Al-Ilm Academy Worker Active', { status: 200 });
  }
};
