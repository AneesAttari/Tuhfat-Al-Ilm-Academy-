import {
  ACADEMY_EMAIL,
  EdgeEnv,
  getEffectiveEdgeEmailConfig,
  sendViaFormSubmit,
  sendViaResend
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

export async function onRequestPost(context: { request: Request; env: EdgeEnv }) {
  try {
    let body: any = {};
    try {
      body = await context.request.json();
    } catch {}

    const targetEmail = (body.email || context.env.EMAIL_TO || ACADEMY_EMAIL)
      .trim()
      .toLowerCase();
    const now = new Date().toISOString();

    const { apiKey, status: emailConfig } = await getEffectiveEdgeEmailConfig(
      context.env,
      'cloudflare-pages'
    );

    const diagnostics: any = {
      timestamp: now,
      runtime: 'cloudflare-pages',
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
        subject: `[Verified Test] Tuhfat Al-Ilm Academy Email Verification (${now.slice(11, 19)} UTC)`,
        html: `
          <div style="font-family:sans-serif;padding:24px;background:#FAF9F5;border-radius:12px;max-width:550px;margin:auto;">
            <h2 style="color:#064E3B;margin-top:0;">Email Verification Successful</h2>
            <p style="color:#334155;">Assalamu Alaikum. This test email confirms that your Tuhfat Al-Ilm Academy email system is delivering notifications via Resend.</p>
            <div style="background:#ECFDF5;padding:12px;border-radius:8px;border:1px solid #A7F3D0;font-size:13px;color:#064E3B;">
              Delivered from Cloudflare Pages at: <strong>${now}</strong>
            </div>
          </div>
        `,
        text: `Assalamu Alaikum. This test email confirms that Tuhfat Al-Ilm Academy Resend email dispatch is operational. Sent at: ${now}`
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
        error:
          'RESEND_API_KEY is not configured in Cloudflare Dashboard Variables/Secrets or KV storage.'
      };
    }

    const fsRes = await sendViaFormSubmit({
      targets: [targetEmail],
      payload: {
        _subject: `[Test Notification] Tuhfat Al-Ilm Academy Email Verification (${targetEmail})`,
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
        : 'FormSubmit delivered, but RESEND_API_KEY is still missing on Cloudflare—add it in Cloudflare Secrets for reliable permanent delivery.';
    } else if (fsRes.needsActivation && !apiKey) {
      message = `RESEND_API_KEY is not configured on Cloudflare AND FormSubmit requires activation in ${targetEmail}.`;
    } else {
      message =
        'Email delivery failed on all channels. Review the live channel diagnostics below.';
    }

    return corsResponse({
      success: overallSuccess,
      needsActivation: fsRes.needsActivation && !resendSucceeded,
      message,
      diagnostics
    });
  } catch (err: any) {
    return corsResponse(
      { success: false, error: err?.message || String(err) },
      500
    );
  }
}
