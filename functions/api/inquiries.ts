import {
  EdgeEnv,
  dispatchEdgeBookingEmail,
  getKvBinding
} from '../../shared/emailCore';

function corsResponse(body: any, status = 200): Response {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-email'
  };

  if (status === 204 || body === null) {
    return new Response(null, { status: 204, headers });
  }

  return new Response(typeof body === 'string' ? body : JSON.stringify(body), {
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

export async function onRequestGet(context: { env: EdgeEnv }) {
  const kv = getKvBinding(context.env);
  if (kv) {
    try {
      const raw = await kv.get('latest_inquiries');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return corsResponse({ success: true, inquiries: parsed, count: parsed.length });
        }
      }
    } catch {}
  }
  return corsResponse({ success: true, inquiries: [], count: 0 });
}

export async function onRequestPost(context: { request: Request; env: EdgeEnv }) {
  try {
    let body: any = {};
    try {
      body = await context.request.json();
    } catch {
      return corsResponse({ error: 'Invalid JSON payload.' }, 400);
    }

    const name = (body.name || '').trim();
    const phone = (body.phone || '').trim();
    const email = (body.email || '').trim();
    const course = (body.course || 'General Academic Inquiry').trim();
    const parent_name = (body.parent_name || body.parentName || '').trim();
    const preferred_date = (body.preferred_date || body.preferredDate || '').trim();
    const preferred_time = (body.preferred_time || body.preferredTime || '').trim();
    const timezone = (body.timezone || '').trim();
    const country = (body.country || '').trim();
    const message = (body.message || '').trim();
    const source = (body.source || 'Contact Page - Academic Inquiry').trim();

    if (!name || !phone) {
      return corsResponse({ error: 'Name and Phone / WhatsApp number are required.' }, 400);
    }

    const bookingId =
      body.id && typeof body.id === 'string' && body.id.startsWith('TAB-')
        ? body.id
        : 'TAB-' + Math.floor(100000 + Math.random() * 900000);
    const now = new Date().toISOString();

    const record: any = {
      id: bookingId,
      name,
      parent_name,
      email,
      phone,
      course,
      preferred_date,
      preferred_time,
      timezone,
      country,
      message,
      source,
      status: 'New',
      created_at: now,
      updated_at: now
    };

    const notification = await dispatchEdgeBookingEmail(
      context.env,
      'cloudflare-pages',
      record
    );

    record.email_sent = notification.sent;
    record.email_provider = notification.provider;
    if (notification.error) {
      record.email_error = notification.error;
    }

    const kv = getKvBinding(context.env);
    if (kv) {
      try {
        let existingList: any[] = [];
        const raw = await kv.get('latest_inquiries');
        if (raw) existingList = JSON.parse(raw);
        const updated = [
          record,
          ...existingList.filter((item: any) => item.id !== record.id)
        ].slice(0, 150);
        await kv.put('latest_inquiries', JSON.stringify(updated));
        await kv.put(`inquiry:${record.id}`, JSON.stringify(record));
      } catch (kvErr) {
        console.warn('[Cloudflare Pages KV Error]:', kvErr);
      }
    }

    return corsResponse(
      {
        success: true,
        bookingId,
        inquiryId: bookingId,
        booking: record,
        notification,
        message: 'Inquiry saved successfully.'
      },
      201
    );
  } catch (err: any) {
    return corsResponse(
      { error: 'Failed to process inquiry.', details: err?.message || String(err) },
      500
    );
  }
}
