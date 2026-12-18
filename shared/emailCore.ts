/**
 * Shared Edge-Compatible Email & Settings Core
 * Works identically on Cloudflare Pages Functions, Cloudflare Workers, and Node.js.
 */

export const OWNER_EMAIL = 'aneesattari67@gmail.com';
export const ACADEMY_EMAIL = 'tuhfatalilmacademy@gmail.com';
export const AUTHORIZED_ADMIN_EMAILS = [OWNER_EMAIL, ACADEMY_EMAIL];
export const DEFAULT_SENDER = 'Tuhfat Al-Ilm Academy <onboarding@resend.dev>';

export interface EdgeEnv {
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  EMAIL_TO?: string;
  INQUIRIES_KV?: any;
  KV?: any;
  [key: string]: any;
}

export interface EmailConfigStatus {
  configured: boolean;
  persistenceMode: 'env-secret' | 'kv' | 'database' | 'none';
  maskedKeyHint: string;
  sender: string;
  domainVerified: boolean;
  hasKv: boolean;
  recipients: string[];
  runtime: string;
}

export function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function maskApiKey(key?: string | null): string {
  const clean = (key || '').trim();
  if (!clean) return '';
  if (clean.length <= 10) return 're_••••';
  return `${clean.slice(0, 6)}••••${clean.slice(-4)}`;
}

export function getKvBinding(env?: EdgeEnv | null): any | null {
  return env?.INQUIRIES_KV || env?.KV || null;
}

export async function getKvResendKey(env?: EdgeEnv | null): Promise<string> {
  const kv = getKvBinding(env);
  if (!kv) return '';
  try {
    const val = await kv.get('secret:resend_api_key');
    return typeof val === 'string' ? val.trim() : '';
  } catch {
    return '';
  }
}

export async function getEffectiveEdgeEmailConfig(
  env: EdgeEnv,
  runtime: 'cloudflare-pages' | 'cloudflare-worker'
): Promise<{ apiKey: string; status: EmailConfigStatus }> {
  const envKey = (env?.RESEND_API_KEY || '').trim();
  const kvKey = envKey ? '' : await getKvResendKey(env);
  const apiKey = envKey || kvKey;

  const sender = (env?.EMAIL_FROM || DEFAULT_SENDER).trim();
  const domainVerified = !sender.toLowerCase().includes('resend.dev');
  const hasKv = Boolean(getKvBinding(env));

  let persistenceMode: EmailConfigStatus['persistenceMode'] = 'none';
  if (envKey) persistenceMode = 'env-secret';
  else if (kvKey) persistenceMode = 'kv';

  const configuredTo = (env?.EMAIL_TO || OWNER_EMAIL)
    .split(',')
    .map((e: string) => e.trim())
    .filter(Boolean);
  const recipients = domainVerified
    ? (configuredTo.length > 0 ? Array.from(new Set(configuredTo)) : [OWNER_EMAIL])
    : [OWNER_EMAIL];

  return {
    apiKey,
    status: {
      configured: Boolean(apiKey),
      persistenceMode,
      maskedKeyHint: maskApiKey(apiKey),
      sender,
      domainVerified,
      hasKv,
      recipients,
      runtime
    }
  };
}

export function isAuthorizedAdminRequest(request: Request): { ok: boolean; email: string } {
  const headerEmail = (request.headers.get('x-admin-email') || '').trim().toLowerCase();
  if (headerEmail && AUTHORIZED_ADMIN_EMAILS.includes(headerEmail)) {
    return { ok: true, email: headerEmail };
  }
  return { ok: false, email: '' };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 8000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function generateBookingEmailHtml(data: {
  id: string;
  name: string;
  parent_name?: string;
  phone: string;
  email?: string;
  course: string;
  preferred_date?: string;
  preferred_time?: string;
  timezone?: string;
  country?: string;
  message?: string;
  source?: string;
  submitted_at: string;
}): string {
  const waNumber = (data.phone || '').replace(/[^0-9]/g, '');
  const waLink = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Assalamu Alaikum ${data.name}, this is Tuhfat Al-Ilm Academy regarding your Free Trial class booking (${data.id}).`
      )}`
    : '';

  const safeName = escapeHtml(data.name);
  const safeParent = escapeHtml(data.parent_name || '');
  const safeCourse = escapeHtml(data.course);
  const safePhone = escapeHtml(data.phone);
  const safeEmail = escapeHtml(data.email || '');
  const safeDate = escapeHtml(data.preferred_date || 'Flexible / As soon as possible');
  const safeTime = escapeHtml(data.preferred_time || 'Flexible');
  const safeLocation = escapeHtml([data.country, data.timezone].filter(Boolean).join(' · '));
  const safeSource = escapeHtml(data.source || 'Website Trial Booking Form');
  const safeMessage = escapeHtml(data.message || '');
  const safeId = escapeHtml(data.id);
  const safeSubmittedAt = escapeHtml(data.submitted_at);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Free Trial Booking — Tuhfat Al-Ilm Academy</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF9F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1E2320;line-height:1.6;">
  <div style="max-width:620px;margin:28px auto;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;box-shadow:0 4px 14px rgba(0,0,0,0.05);">
    <div style="background:linear-gradient(135deg, #064E3B 0%, #043D2E 100%);padding:30px 24px;text-align:center;color:#ffffff;">
      <div style="font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:#34D399;margin-bottom:6px;">
        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
      </div>
      <h1 style="margin:0;font-size:22px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">
        New Trial Class Booking
      </h1>
      <p style="margin:6px 0 0 0;font-size:14px;color:#E2E8F0;">
        Tuhfat Al-Ilm Academy Admissions System
      </p>
    </div>
    <div style="background-color:#ECFDF5;border-bottom:1px solid #A7F3D0;padding:12px 24px;display:flex;justify-content:space-between;align-items:center;">
      <span style="font-size:13px;font-weight:600;color:#064E3B;">
        Reference: <strong style="font-family:monospace;font-size:14px;color:#043D2E;">${safeId}</strong>
      </span>
      <span style="font-size:12px;color:#059669;font-weight:600;">
        Status: <strong>New (Action Required)</strong>
      </span>
    </div>
    <div style="padding:28px 24px;">
      <p style="margin-top:0;font-size:15px;color:#334155;">Assalamu Alaikum,</p>
      <p style="font-size:14px;color:#475569;margin-bottom:20px;">
        A new student submitted a booking request through the Tuhfat Al-Ilm Academy website:
      </p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:22px;font-size:14px;">
        <tbody>
          <tr style="border-bottom:1px solid #F1F5F9;">
            <td style="padding:10px 6px;color:#64748B;font-weight:600;width:38%;">Student Name:</td>
            <td style="padding:10px 6px;color:#0F172A;font-weight:700;">${safeName}</td>
          </tr>
          ${safeParent ? `
          <tr style="border-bottom:1px solid #F1F5F9;">
            <td style="padding:10px 6px;color:#64748B;font-weight:600;">Parent / Guardian:</td>
            <td style="padding:10px 6px;color:#0F172A;">${safeParent}</td>
          </tr>` : ''}
          <tr style="border-bottom:1px solid #F1F5F9;">
            <td style="padding:10px 6px;color:#64748B;font-weight:600;">Selected Course:</td>
            <td style="padding:10px 6px;color:#064E3B;font-weight:700;">${safeCourse}</td>
          </tr>
          <tr style="border-bottom:1px solid #F1F5F9;">
            <td style="padding:10px 6px;color:#64748B;font-weight:600;">WhatsApp / Phone:</td>
            <td style="padding:10px 6px;color:#0F172A;font-family:monospace;font-size:14px;">
              <a href="tel:${safePhone}" style="color:#064E3B;text-decoration:none;font-weight:700;">${safePhone}</a>
            </td>
          </tr>
          ${safeEmail ? `
          <tr style="border-bottom:1px solid #F1F5F9;">
            <td style="padding:10px 6px;color:#64748B;font-weight:600;">Student Email:</td>
            <td style="padding:10px 6px;color:#0F172A;">
              <a href="mailto:${safeEmail}" style="color:#064E3B;text-decoration:underline;">${safeEmail}</a>
            </td>
          </tr>` : ''}
          <tr style="border-bottom:1px solid #F1F5F9;">
            <td style="padding:10px 6px;color:#64748B;font-weight:600;">Preferred Date:</td>
            <td style="padding:10px 6px;color:#0F172A;">${safeDate}</td>
          </tr>
          <tr style="border-bottom:1px solid #F1F5F9;">
            <td style="padding:10px 6px;color:#64748B;font-weight:600;">Preferred Time:</td>
            <td style="padding:10px 6px;color:#0F172A;">${safeTime}</td>
          </tr>
          ${safeLocation ? `
          <tr style="border-bottom:1px solid #F1F5F9;">
            <td style="padding:10px 6px;color:#64748B;font-weight:600;">Country / Timezone:</td>
            <td style="padding:10px 6px;color:#0F172A;">${safeLocation}</td>
          </tr>` : ''}
          <tr style="border-bottom:1px solid #F1F5F9;">
            <td style="padding:10px 6px;color:#64748B;font-weight:600;">Source:</td>
            <td style="padding:10px 6px;color:#64748B;">${safeSource}</td>
          </tr>
          <tr style="border-bottom:1px solid #F1F5F9;">
            <td style="padding:10px 6px;color:#64748B;font-weight:600;">Submission Time:</td>
            <td style="padding:10px 6px;color:#64748B;font-size:13px;">${safeSubmittedAt}</td>
          </tr>
        </tbody>
      </table>
      ${safeMessage ? `
      <div style="background-color:#FAF9F5;border-left:4px solid #064E3B;padding:12px 16px;border-radius:8px;margin-bottom:22px;">
        <div style="font-size:11px;font-weight:700;color:#064E3B;text-transform:uppercase;margin-bottom:4px;">Student Notes:</div>
        <p style="margin:0;font-size:14px;color:#334155;font-style:italic;">"${safeMessage}"</p>
      </div>` : ''}
      <div style="text-align:center;margin:28px 0 10px 0;">
        ${waLink ? `
        <a href="${waLink}" style="display:inline-block;background-color:#059669;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 22px;border-radius:10px;margin-right:8px;">
          Open WhatsApp &rarr;
        </a>` : ''}
        <a href="https://tuhfatalilm.online/admin" style="display:inline-block;background-color:#064E3B;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 22px;border-radius:10px;">
          Open Admin Portal &rarr;
        </a>
      </div>
    </div>
  </div>
</body>
</html>`.trim();
}

export async function sendViaResend(params: {
  apiKey: string;
  sender?: string;
  toRecipients?: string[];
  replyTo?: string;
  subject: string;
  html?: string;
  text: string;
}): Promise<{
  ok: boolean;
  status: number;
  id?: string;
  recipients: string[];
  response?: any;
  error?: string;
}> {
  const sender = (params.sender || DEFAULT_SENDER).trim();
  const domainVerified = !sender.toLowerCase().includes('resend.dev');

  let recipients = params.toRecipients?.length
    ? params.toRecipients
    : [OWNER_EMAIL];

  const attemptSend = async (toList: string[]) => {
    const payload: any = {
      from: sender,
      to: toList,
      subject: params.subject,
      text: params.text
    };
    if (params.html) payload.html = params.html;
    if (params.replyTo && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(params.replyTo)) {
      payload.reply_to = params.replyTo;
    }

    const res = await fetchWithTimeout(
      'https://api.resend.com/emails',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${params.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      },
      8000
    );

    const rawText = await res.text();
    let parsed: any = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {}
    return { res, parsed, rawText };
  };

  try {
    let { res, parsed, rawText } = await attemptSend(recipients);

    // If Resend free-tier 403 mentions a specific registered account email, automatically retry with that owner email!
    if (!res.ok && res.status === 403 && !domainVerified) {
      const msg = String(parsed?.message || rawText || '');
      const ownerMatch = msg.match(/\(([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\)/);
      const detectedOwner = ownerMatch?.[1]?.toLowerCase();
      const alternateAdmin =
        detectedOwner && detectedOwner !== recipients[0]?.toLowerCase()
          ? detectedOwner
          : recipients[0]?.toLowerCase() === OWNER_EMAIL
          ? ACADEMY_EMAIL
          : OWNER_EMAIL;

      if (alternateAdmin) {
        recipients = [alternateAdmin];
        ({ res, parsed, rawText } = await attemptSend(recipients));
      }
    }

    if (res.ok) {
      return {
        ok: true,
        status: res.status,
        id: parsed?.id,
        recipients,
        response: parsed || rawText
      };
    }

    return {
      ok: false,
      status: res.status,
      recipients,
      response: parsed || rawText,
      error: parsed?.message || `Resend returned status ${res.status}`
    };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      recipients,
      error: err?.name === 'AbortError' ? 'Resend API request timed out after 8s' : err?.message || String(err)
    };
  }
}

export async function sendViaFormSubmit(params: {
  targets: string[];
  payload: Record<string, string>;
}): Promise<{
  ok: boolean;
  needsActivation: boolean;
  error?: string;
  results: Array<{ target: string; status: number; ok: boolean; needsActivation: boolean; response: any }>;
}> {
  const settled = await Promise.allSettled(
    params.targets.map(async (target) => {
      try {
        const res = await fetchWithTimeout(
          `https://formsubmit.co/ajax/${encodeURIComponent(target)}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
              Referer: 'https://tuhfatalilm.online',
              Origin: 'https://tuhfatalilm.online'
            },
            body: JSON.stringify(params.payload)
          },
          7500
        );

        const raw = await res.text();
        let json: any = null;
        try {
          json = JSON.parse(raw);
        } catch {}

        const msgLower = String(json?.message || raw || '').toLowerCase();
        const needsActivation =
          msgLower.includes('activation') || msgLower.includes('activate form');
        const delivered =
          res.ok &&
          !needsActivation &&
          (json?.success === 'true' || json?.success === true);

        return {
          target,
          status: res.status,
          ok: delivered,
          needsActivation,
          response: json || raw
        };
      } catch (err: any) {
        return {
          target,
          status: 0,
          ok: false,
          needsActivation: false,
          response: {
            error:
              err?.name === 'AbortError'
                ? 'FormSubmit gateway timed out after 7.5s'
                : err?.message || String(err)
          }
        };
      }
    })
  );

  const results = settled.map((r, i) =>
    r.status === 'fulfilled'
      ? r.value
      : {
          target: params.targets[i],
          status: 0,
          ok: false,
          needsActivation: false,
          response: { error: String(r.reason) }
        }
  );

  const ok = results.some((r) => r.ok);
  const needsActivation = results.some((r) => r.needsActivation);
  const firstError = ok
    ? undefined
    : results
        .map((r) => `${r.target}: ${r.response?.message || r.response?.error || `HTTP ${r.status}`}`)
        .join('; ');

  return { ok, needsActivation, error: firstError, results };
}

export async function dispatchEdgeBookingEmail(
  env: EdgeEnv,
  runtime: 'cloudflare-pages' | 'cloudflare-worker',
  booking: {
    id: string;
    name: string;
    parent_name?: string;
    phone: string;
    email?: string;
    course: string;
    preferred_date?: string;
    preferred_time?: string;
    timezone?: string;
    country?: string;
    message?: string;
    source?: string;
    created_at: string;
  }
): Promise<{
  sent: boolean;
  provider: 'resend' | 'formsubmit' | 'none';
  status: 'sent' | 'failed' | 'pending_configuration';
  id?: string;
  recipient: string;
  error?: string;
  needsActivation?: boolean;
}> {
  const { apiKey, status: emailConfig } = await getEffectiveEdgeEmailConfig(env, runtime);
  let resendError: string | undefined;

  if (apiKey) {
    const html = generateBookingEmailHtml({ ...booking, submitted_at: booking.created_at });
    const text = `New Trial Booking (${booking.id})\nStudent: ${booking.name}\nPhone: ${booking.phone}\nEmail: ${booking.email || 'N/A'}\nCourse: ${booking.course}\nDate/Time: ${booking.preferred_date || 'Flexible'} ${booking.preferred_time || ''}\nCountry: ${booking.country || 'N/A'}\nMessage: ${booking.message || 'None'}`;

    const resendRes = await sendViaResend({
      apiKey,
      sender: emailConfig.sender,
      toRecipients: emailConfig.recipients,
      replyTo: booking.email,
      subject: `New Free Trial Booking — Tuhfat Al-Ilm Academy: ${booking.name} (${booking.course})`,
      html,
      text
    });

    if (resendRes.ok) {
      return {
        sent: true,
        provider: 'resend',
        status: 'sent',
        id: resendRes.id,
        recipient: resendRes.recipients.join(', ')
      };
    }

    resendError = resendRes.error;
    console.warn(`[${runtime}] Resend delivery failed:`, resendError);
  }

  // Bounded FormSubmit fallback (strict JSON check + 7.5s timeout)
  const fsRes = await sendViaFormSubmit({
    targets: emailConfig.domainVerified ? emailConfig.recipients : [OWNER_EMAIL],
    payload: {
      _subject: `New Free Trial Class Booking: ${booking.name} (${booking.course})`,
      _template: 'table',
      _captcha: 'false',
      'Booking Reference ID': booking.id,
      'Student Name': booking.name,
      'Parent / Guardian': booking.parent_name || 'N/A',
      'Phone / WhatsApp': booking.phone,
      'Email Address': booking.email || 'Not provided',
      'Selected Course': booking.course,
      'Preferred Date': booking.preferred_date || 'Flexible',
      'Preferred Time': booking.preferred_time || 'Flexible',
      Timezone: booking.timezone || 'Not specified',
      Country: booking.country || 'Not specified',
      'Message / Notes': booking.message || 'None',
      'Submission Timestamp': booking.created_at
    }
  });

  if (fsRes.ok) {
    return {
      sent: true,
      provider: 'formsubmit',
      status: 'sent',
      id: `fs-${booking.id}`,
      recipient: fsRes.results.filter((r) => r.ok).map((r) => r.target).join(', ')
    };
  }

  const combinedError = [
    !apiKey ? 'RESEND_API_KEY not configured on Cloudflare runtime' : resendError ? `Resend: ${resendError}` : '',
    fsRes.error ? `FormSubmit: ${fsRes.error}` : ''
  ]
    .filter(Boolean)
    .join(' | ');

  return {
    sent: false,
    provider: 'none',
    status: apiKey ? 'failed' : 'pending_configuration',
    recipient: emailConfig.recipients.join(', '),
    error: combinedError,
    needsActivation: fsRes.needsActivation
  };
}
