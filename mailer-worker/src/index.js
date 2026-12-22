/**
 * Cloudflare Worker: roberto-perez-mailer
 * Servicio interno conectado por Service Binding desde Cloudflare Pages
 * para enviar notificaciones del formulario mediante Cloudflare Email Sending.
 */

const ALLOWED_TO = 'servicio@robertoperez.com';
const DEFAULT_FROM = 'contacto@envios.robertoperez.com';

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return Response.json({ ok: false, error: 'Method not allowed' }, { status: 405 });
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return Response.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
    }

    const fromEmail = String(payload?.fromEmail || DEFAULT_FROM).trim();
    const fromName = String(payload?.fromName || 'Sitio Web Roberto Pérez').trim();
    const to = String(payload?.to || ALLOWED_TO).trim();
    const replyTo = String(payload?.replyTo || '').trim();
    const subject = String(payload?.subject || '').trim();
    const text = String(payload?.text || '').trim();
    const html = String(payload?.html || '').trim();

    if (!subject || (!text && !html)) {
      return Response.json({ ok: false, error: 'Missing subject or body' }, { status: 400 });
    }

    if (!env.SEND_EMAIL || typeof env.SEND_EMAIL.send !== 'function') {
      console.error(JSON.stringify({ event: 'send_email_binding_missing' }));
      return Response.json({ ok: false, error: 'SEND_EMAIL binding missing' }, { status: 500 });
    }

    try {
      const message = {
        from: { email: fromEmail, name: fromName },
        to,
        subject,
        ...(replyTo ? { replyTo } : {}),
        ...(text ? { text } : {}),
        ...(html ? { html } : {})
      };

      const result = await env.SEND_EMAIL.send(message);
      console.log(
        JSON.stringify({
          event: 'email_sent',
          to,
          fromEmail,
          messageId: result?.messageId || null
        })
      );
      return Response.json({ ok: true, messageId: result?.messageId || null });
    } catch (err) {
      const code = err?.code || 'SEND_ERROR';
      const detail = err?.message || String(err);
      console.error(
        JSON.stringify({
          event: 'email_send_error',
          code,
          message: detail,
          to,
          fromEmail
        })
      );
      const isPendingOrVerification =
        /not.?verif|pending|restricted/i.test(`${code} ${detail}`);
      return Response.json(
        {
          ok: false,
          code,
          error: detail,
          pendingVerification: isPendingOrVerification
        },
        { status: isPendingOrVerification ? 409 : 502 }
      );
    }
  }
};
