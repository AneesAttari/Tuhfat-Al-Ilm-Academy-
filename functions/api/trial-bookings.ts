import {
  EdgeEnv,
  dispatchEdgeBookingEmail,
  getKvBinding
} from '../../shared/emailCore';

function corsResponse(body: any, status = 200): Response {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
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
      return corsResponse({ error: 'Invalid JSON request payload.' }, 400);
    }

    const name = (body.name || '').trim();
    const phone = (body.phone || '').trim();
    const email = (body.email || '').trim();
    const course = (body.course || 'Quran Reading / Nazra').trim();
    const parent_name = (body.parent_name || body.parentName || '').trim();
    const preferred_date = (body.preferred_date || body.preferredDate || '').trim();
    const preferred_time = (body.preferred_time || body.preferredTime || '').trim();
    const timezone = (body.timezone || '').trim();
    const country = (body.country || '').trim();
    const message = (body.message || '').trim();
    const source = (body.source || 'Website - Free Trial Booking').trim();

    if (!name || !phone) {
      return corsResponse(
        { error: 'Student Name and Phone / WhatsApp number are required to book a free trial.' },
        400
      );
    }

    const bookingId =
      body.id && typeof body.id === 'string' && body.id.startsWith('TAB-')
        ? body.id
        : 'TAB-' + Math.floor(100000 + Math.random() * 900000);
    const now = new Date().toISOString();

    const bookingRecord: any = {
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
      bookingRecord
    );

    bookingRecord.email_sent = notification.sent;
    bookingRecord.email_provider = notification.provider;
    if (notification.error) {
      bookingRecord.email_error = notification.error;
    }

    const kv = getKvBinding(context.env);
    if (kv) {
      try {
        let existingList: any[] = [];
        const raw = await kv.get('latest_inquiries');
        if (raw) existingList = JSON.parse(raw);
        const updated = [
          bookingRecord,
          ...existingList.filter((item: any) => item.id !== bookingRecord.id)
        ].slice(0, 150);
        await kv.put('latest_inquiries', JSON.stringify(updated));
        await kv.put(`inquiry:${bookingRecord.id}`, JSON.stringify(bookingRecord));
      } catch (kvErr) {
        console.warn('[Cloudflare Pages KV Error]:', kvErr);
      }
    }

    return corsResponse(
      {
        success: true,
        bookingId,
        booking: bookingRecord,
        notification,
        message:
          'Your trial booking has been received! Our academic coordinator will contact you via email & WhatsApp to confirm your class schedule.'
      },
      201
    );
  } catch (err: any) {
    console.error('[Trial Booking Error]:', err);
    return corsResponse(
      {
        error: 'An unexpected error occurred while processing your booking.',
        details: err?.message || String(err)
      },
      500
    );
  }
}
