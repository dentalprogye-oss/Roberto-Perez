/**
 * Cloudflare Pages Function: POST /api/contact
 * Envía el formulario directamente a servicio@robertoperez.com cuando se configura
 * RESEND_API_KEY (Environment variable / Secret en Cloudflare Pages) o el binding
 * nativo SEND_EMAIL (Cloudflare Email Sending con dominio verificado).
 * Si aún no hay proveedor configurado, responde HTTP 501 para que el cliente use el fallback mailto/WhatsApp.
 */

const RECIPIENT = 'servicio@robertoperez.com';

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidPhone(phone) {
  if (!phone) return true;
  if (typeof phone !== 'string') return false;
  const val = phone.trim();
  if (!val) return true;
  if (!/^\+?[\d\s().-]+$/.test(val) || val.indexOf('+', 1) !== -1) return false;
  const digits = val.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15 && !/^(\d)\1+$/.test(digits);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Formato JSON inválido.' }, { status: 400 });
  }

  const name = String(body?.name || '').trim();
  const organization = String(body?.organization || '').trim();
  const country = String(body?.country || '').trim();
  const email = String(body?.email || '').trim();
  const service = String(body?.service || 'Contacto web').trim();
  const phone = String(body?.phone || '').trim();
  const message = String(body?.message || '').trim();

  if (name.length < 2 || organization.length < 2 || country.length < 2 || !isValidEmail(email) || !isValidPhone(phone) || message.length < 10) {
    return Response.json({ error: 'Revise los campos obligatorios y el formato del teléfono o correo.' }, { status: 422 });
  }

  const subject = `[robertoperez.com] ${service} · ${organization} (${country})`;
  const textBody =
    `Nueva solicitud desde robertoperez.com\n\n` +
    `Nombre: ${name}\n` +
    `Empresa / Organización: ${organization}\n` +
    `País y ciudad: ${country}\n` +
    `Correo: ${email}\n` +
    (phone ? `Teléfono / WhatsApp: ${phone}\n` : '') +
    `Servicio: ${service}\n\n` +
    `Mensaje:\n${message}`;

  const htmlBody = `
    <div style="font-family: sans-serif; color: #111317; line-height: 1.55;">
      <h2 style="margin-bottom: 12px;">Nueva solicitud desde robertoperez.com</h2>
      <p><strong>Servicio:</strong> ${escapeHtml(service)}</p>
      <p><strong>Nombre:</strong> ${escapeHtml(name)}</p>
      <p><strong>Empresa / Organización:</strong> ${escapeHtml(organization)}</p>
      <p><strong>País y ciudad:</strong> ${escapeHtml(country)}</p>
      <p><strong>Correo:</strong> ${escapeHtml(email)}</p>
      ${phone ? `<p><strong>Teléfono / WhatsApp:</strong> ${escapeHtml(phone)}</p>` : ''}
      <hr style="border: 0; border-top: 1px solid #ddd; margin: 16px 0;" />
      <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
    </div>
  `;

  const fromEmail = env.FROM_EMAIL || 'contacto@envios.robertoperez.com';

  // Ruta 1A: Service Binding hacia el Worker roberto-perez-mailer (Cloudflare Email Sending)
  if (env.MAILER && typeof env.MAILER.fetch === 'function') {
    const mailerResp = await env.MAILER.fetch('https://mailer.internal/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fromEmail,
        fromName: 'Sitio Web Roberto Pérez',
        to: RECIPIENT,
        replyTo: email,
        subject,
        text: textBody,
        html: htmlBody
      })
    });

    const mailerData = await mailerResp.json().catch(() => ({}));
    if (mailerResp.ok && mailerData.ok) {
      return Response.json({
        sent: true,
        provider: 'cloudflare-email',
        messageId: mailerData.messageId || null
      });
    }

    if (mailerData.pendingVerification) {
      return Response.json(
        {
          sent: false,
          reason: 'recipient_verification_pending',
          detail: mailerData.error || 'Destination address verification pending'
        },
        { status: 409 }
      );
    }

    return Response.json(
      {
        sent: false,
        error: 'No se pudo entregar el correo mediante Cloudflare Email Sending.',
        detail: mailerData.error || null
      },
      { status: 502 }
    );
  }

  // Ruta 1B: Cloudflare Email Sending binding directo (si estuviera conectado directamente)
  if (env.SEND_EMAIL && typeof env.SEND_EMAIL.send === 'function') {
    try {
      const res = await env.SEND_EMAIL.send({
        from: { email: fromEmail, name: 'Sitio Web Roberto Pérez' },
        to: RECIPIENT,
        replyTo: email,
        subject,
        text: textBody,
        html: htmlBody
      });
      return Response.json({
        sent: true,
        provider: 'cloudflare-email',
        messageId: res?.messageId || null
      });
    } catch (err) {
      const msg = err?.message || String(err);
      const isPending = /not.?verif|pending|restricted/i.test(`${err?.code || ''} ${msg}`);
      return Response.json(
        {
          sent: false,
          reason: isPending ? 'recipient_verification_pending' : 'cloudflare_email_error',
          detail: msg
        },
        { status: isPending ? 409 : 502 }
      );
    }
  }

  // Ruta 2: Resend API (recomendado si el dominio aún no está en Cloudflare Email Sending)
  if (env.RESEND_API_KEY) {
    const fromAddr = env.FROM_EMAIL || 'Roberto Pérez Web <onboarding@resend.dev>';
    const resendResp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromAddr,
        to: [RECIPIENT],
        reply_to: email,
        subject,
        text: textBody,
        html: htmlBody
      })
    });

    if (!resendResp.ok) {
      const detail = await resendResp.text().catch(() => '');
      return Response.json({ error: 'No se pudo entregar el correo en el proveedor.', detail }, { status: 502 });
    }
    return Response.json({ sent: true, provider: 'resend' });
  }

  return Response.json({ sent: false, reason: 'email_provider_not_configured' }, { status: 501 });
}
