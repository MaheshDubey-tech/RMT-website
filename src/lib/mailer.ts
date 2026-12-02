import nodemailer from 'nodemailer';
import { BUSINESS_INFO } from '@/data/catalog';
import { cleanHeaderText, escapeHtml } from './security';
import type { CustomerInquiry, EmailDeliveryResult } from './types';

export function getMailConfigStatus(): {
  configured: boolean;
  provider: 'resend' | 'smtp' | 'none';
  targetEmail: string;
  webhookConfigured: boolean;
} {
  const targetEmail = process.env.BUSINESS_EMAIL || BUSINESS_INFO.email;
  if (process.env.RESEND_API_KEY) {
    return {
      configured: true,
      provider: 'resend',
      targetEmail,
      webhookConfigured: Boolean(process.env.LEAD_WEBHOOK_URL),
    };
  }
  if (process.env.SMTP_PASS) {
    return {
      configured: true,
      provider: 'smtp',
      targetEmail,
      webhookConfigured: Boolean(process.env.LEAD_WEBHOOK_URL),
    };
  }
  return {
    configured: false,
    provider: 'none',
    targetEmail,
    webhookConfigured: Boolean(process.env.LEAD_WEBHOOK_URL),
  };
}

function formatLocation(inquiry: CustomerInquiry): string {
  const { city, region, country } = inquiry.telemetry.geo;
  const parts = [city, region, country].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : 'Unknown (Local / VPN)';
}

function buildAdminEmailHtml(inquiry: CustomerInquiry): string {
  const e = escapeHtml;
  const location = formatLocation(inquiry);
  const servicesHtml =
    inquiry.services.length > 0
      ? inquiry.services
          .map(
            (s) =>
              `<span style="display:inline-block;background:#FBE46D;color:#3A3550;padding:4px 10px;border-radius:99px;font-size:12px;font-weight:600;margin:2px 4px 2px 0;">${e(s)}</span>`
          )
          .join('')
      : '<span style="color:#666;">General Inquiry</span>';

  const viewedTrail =
    inquiry.telemetry.viewedServices.length > 0
      ? inquiry.telemetry.viewedServices.map((s) => e(s)).join(' → ')
      : 'Direct form open';

  const cleanPhone = inquiry.phone.replace(/[^+\d]/g, '');

  return `
  <div style="background:#F7F0E4;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#3A3550;">
    <div style="max-width:640px;margin:0 auto;background:#FAF4E8;border:1px solid rgba(58,53,80,0.18);border-radius:12px;overflow:hidden;">
      <div style="height:8px;background:linear-gradient(90deg,#F28B82 0%,#FBC85D 25%,#8FD3B6 50%,#7FB2EC 75%,#B79CE8 100%);"></div>
      <div style="padding:28px;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#6E6885;">
          New Customer Inquiry · ${e(inquiry.id)}
        </p>
        <h1 style="margin:0 0 18px;font-size:26px;line-height:1.15;color:#3A3550;">
          ${e(inquiry.name)}${inquiry.company ? ` — ${e(inquiry.company)}` : ''}
        </h1>

        <div style="background:#FFFFFF;border:1px solid rgba(58,53,80,0.14);border-radius:8px;padding:18px;margin-bottom:18px;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr><td style="padding:6px 0;color:#6E6885;width:140px;">Email</td><td style="padding:6px 0;"><strong><a href="mailto:${e(inquiry.email)}" style="color:#3A3550;">${e(inquiry.email)}</a></strong></td></tr>
            <tr><td style="padding:6px 0;color:#6E6885;">Phone</td><td style="padding:6px 0;"><strong>${cleanPhone ? `<a href="tel:${e(cleanPhone)}" style="color:#3A3550;">${e(inquiry.phone)}</a>` : 'Not provided'}</strong></td></tr>
            <tr><td style="padding:6px 0;color:#6E6885;">Company</td><td style="padding:6px 0;">${e(inquiry.company || 'Not provided')}</td></tr>
            <tr><td style="padding:6px 0;color:#6E6885;">Budget</td><td style="padding:6px 0;"><strong>${e(inquiry.budget)}</strong></td></tr>
            <tr><td style="padding:6px 0;color:#6E6885;">Timeline</td><td style="padding:6px 0;">${e(inquiry.timeline)}</td></tr>
            <tr><td style="padding:6px 0;color:#6E6885;vertical-align:top;">Services</td><td style="padding:6px 0;">${servicesHtml}</td></tr>
          </table>
        </div>

        <div style="background:#FFFFFF;border:1px solid rgba(58,53,80,0.14);border-radius:8px;padding:18px;margin-bottom:18px;">
          <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#6E6885;margin-bottom:8px;">Project Brief</div>
          <p style="margin:0;white-space:pre-wrap;line-height:1.55;font-size:14px;">${e(inquiry.description || 'No description provided.')}</p>
        </div>

        <div style="background:#EFE5D2;border-radius:8px;padding:16px;font-size:12.5px;line-height:1.6;">
          <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#3A3550;font-weight:700;margin-bottom:8px;">
            Real-Time Customer Details
          </div>
          <div><strong>Location:</strong> ${e(location)}</div>
          <div><strong>Timezone:</strong> ${e(inquiry.telemetry.timezone || 'Unknown')} · <strong>Language:</strong> ${e(inquiry.telemetry.language || 'Unknown')}</div>
          <div><strong>Device:</strong> ${e(inquiry.telemetry.deviceType)} (${e(inquiry.telemetry.os)} / ${e(inquiry.telemetry.browser)}) ${inquiry.telemetry.viewport ? `· ${e(inquiry.telemetry.viewport)}` : ''}</div>
          <div><strong>IP (Masked):</strong> ${e(inquiry.telemetry.ipMasked)}</div>
          <div><strong>Referrer / UTM:</strong> ${e(inquiry.telemetry.referrer || 'Direct')} ${inquiry.telemetry.utmSource ? `· utm_source=${e(inquiry.telemetry.utmSource)}` : ''}</div>
          <div><strong>Services Explored:</strong> ${viewedTrail}</div>
          <div><strong>Time on Site:</strong> ${inquiry.telemetry.timeOnSiteSec}s · <strong>Submitted:</strong> ${e(inquiry.createdAt)}</div>
        </div>

        ${
          cleanPhone
            ? `<div style="margin-top:20px;">
                <a href="https://wa.me/${e(cleanPhone.replace(/^\+/, ''))}" style="display:inline-block;background:#3A3550;color:#F7F0E4;text-decoration:none;padding:10px 18px;border-radius:99px;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;margin-right:8px;">Reply on WhatsApp</a>
                <a href="mailto:${e(inquiry.email)}?subject=${encodeURIComponent('Re: Your inquiry with Rainbow Media Tech')}" style="display:inline-block;border:1px solid #3A3550;color:#3A3550;text-decoration:none;padding:10px 18px;border-radius:99px;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;">Reply by Email</a>
              </div>`
            : ''
        }
      </div>
    </div>
  </div>`;
}

function buildAdminEmailText(inquiry: CustomerInquiry): string {
  return [
    `NEW CUSTOMER INQUIRY — ${BUSINESS_INFO.name}`,
    `Lead ID: ${inquiry.id}`,
    `Submitted: ${inquiry.createdAt}`,
    ``,
    `Name: ${inquiry.name}`,
    `Company: ${inquiry.company || 'N/A'}`,
    `Email: ${inquiry.email}`,
    `Phone: ${inquiry.phone || 'N/A'}`,
    `Services: ${inquiry.services.join(', ') || 'General'}`,
    `Budget: ${inquiry.budget}`,
    `Timeline: ${inquiry.timeline}`,
    ``,
    `Project Brief:`,
    inquiry.description || 'N/A',
    ``,
    `--- REAL-TIME CUSTOMER DETAILS ---`,
    `Location: ${formatLocation(inquiry)}`,
    `Timezone: ${inquiry.telemetry.timezone || 'Unknown'}`,
    `Device: ${inquiry.telemetry.deviceType} (${inquiry.telemetry.os} / ${inquiry.telemetry.browser})`,
    `Referrer: ${inquiry.telemetry.referrer || 'Direct'}`,
    `Explored Services: ${inquiry.telemetry.viewedServices.join(' -> ') || 'Direct'}`,
    `Time on Site: ${inquiry.telemetry.timeOnSiteSec}s`,
  ].join('\n');
}

function buildCustomerAckHtml(inquiry: CustomerInquiry): string {
  const e = escapeHtml;
  return `
  <div style="background:#F7F0E4;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#3A3550;">
    <div style="max-width:580px;margin:0 auto;background:#FAF4E8;border:1px solid rgba(58,53,80,0.18);border-radius:12px;overflow:hidden;">
      <div style="height:8px;background:linear-gradient(90deg,#F28B82 0%,#FBC85D 25%,#8FD3B6 50%,#7FB2EC 75%,#B79CE8 100%);"></div>
      <div style="padding:28px;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#6E6885;">
          Rainbow Media Tech — Your Growth Partner
        </p>
        <h2 style="margin:0 0 14px;font-size:24px;">Thank you, ${e(inquiry.name)}!</h2>
        <p style="line-height:1.6;font-size:15px;">
          We have received your project inquiry (Reference: <strong>${e(inquiry.id)}</strong>). Our team will review your requirements and get back to you shortly.
        </p>
        <div style="background:#FFFFFF;border:1px solid rgba(58,53,80,0.12);border-radius:8px;padding:14px 16px;margin:18px 0;font-size:14px;">
          <div><strong>Selected Services:</strong> ${e(inquiry.services.join(', ') || 'General Consultation')}</div>
          <div><strong>Estimated Budget:</strong> ${e(inquiry.budget)}</div>
          <div><strong>Timeline:</strong> ${e(inquiry.timeline)}</div>
        </div>
        <p style="font-size:14px;line-height:1.6;">
          Need an immediate conversation? Call or WhatsApp us at
          <a href="${BUSINESS_INFO.phoneHref}" style="color:#3A3550;font-weight:600;">${BUSINESS_INFO.phoneDisplay}</a>
          or reply to <a href="mailto:${BUSINESS_INFO.email}" style="color:#3A3550;font-weight:600;">${BUSINESS_INFO.email}</a>.
        </p>
        <p style="margin-top:24px;font-size:12px;color:#6E6885;">
          You Dream. We Create. Together, We Grow.
        </p>
      </div>
    </div>
  </div>`;
}

async function sendViaResend(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  const from = process.env.RESEND_FROM || `${BUSINESS_INFO.name} <onboarding@resend.dev>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: cleanHeaderText(params.subject, 200),
      html: params.html,
      text: params.text,
      ...(params.replyTo ? { reply_to: cleanHeaderText(params.replyTo, 160) } : {}),
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Resend API error ${res.status}: ${errBody.slice(0, 200)}`);
  }
  return true;
}

async function sendViaSmtp(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<boolean> {
  const pass = process.env.SMTP_PASS;
  if (!pass) return false;

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || '465');
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465;
  const user = process.env.SMTP_USER || BUSINESS_INFO.email;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });

  await transporter.sendMail({
    from: `"${BUSINESS_INFO.name}" <${user}>`,
    to: params.to,
    replyTo: params.replyTo ? cleanHeaderText(params.replyTo, 160) : undefined,
    subject: cleanHeaderText(params.subject, 200),
    text: params.text,
    html: params.html,
  });

  return true;
}

async function sendWebhookAlert(inquiry: CustomerInquiry): Promise<boolean> {
  const webhookUrl = process.env.LEAD_WEBHOOK_URL;
  if (!webhookUrl) return false;
  try {
    const parsed = new URL(webhookUrl);
    if (parsed.protocol !== 'https:') return false;
    const summary = `🚀 *New Lead (${inquiry.id})*: *${inquiry.name}*${inquiry.company ? ` (${inquiry.company})` : ''} | ${inquiry.email} | ${inquiry.phone || 'No phone'} | Services: ${inquiry.services.join(', ') || 'General'} | Budget: ${inquiry.budget} | Location: ${formatLocation(inquiry)}`;
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: summary,
        content: summary,
        inquiry,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function dispatchInquiryNotifications(
  inquiry: CustomerInquiry
): Promise<EmailDeliveryResult> {
  const targetEmail = process.env.BUSINESS_EMAIL || BUSINESS_INFO.email;
  const subject = `[RMT Lead ${inquiry.id}] ${cleanHeaderText(inquiry.name, 60)} — ${cleanHeaderText(
    inquiry.services[0] || 'Project Inquiry',
    60
  )}`;
  const adminHtml = buildAdminEmailHtml(inquiry);
  const adminText = buildAdminEmailText(inquiry);

  let sent = false;
  let customerAckSent = false;
  let provider: 'resend' | 'smtp' | 'none' = 'none';
  let error: string | undefined;

  try {
    if (process.env.RESEND_API_KEY) {
      provider = 'resend';
      sent = await sendViaResend({
        to: targetEmail,
        subject,
        html: adminHtml,
        text: adminText,
        replyTo: inquiry.email,
      });
      if (sent) {
        try {
          customerAckSent = await sendViaResend({
            to: inquiry.email,
            subject: `We received your inquiry — ${BUSINESS_INFO.name}`,
            html: buildCustomerAckHtml(inquiry),
            text: `Thank you ${inquiry.name}, we received your inquiry (${inquiry.id}). Call us at ${BUSINESS_INFO.phoneDisplay} or email ${BUSINESS_INFO.email}.`,
            replyTo: targetEmail,
          });
        } catch {
          customerAckSent = false;
        }
      }
    } else if (process.env.SMTP_PASS) {
      provider = 'smtp';
      sent = await sendViaSmtp({
        to: targetEmail,
        subject,
        html: adminHtml,
        text: adminText,
        replyTo: inquiry.email,
      });
      if (sent) {
        try {
          customerAckSent = await sendViaSmtp({
            to: inquiry.email,
            subject: `We received your inquiry — ${BUSINESS_INFO.name}`,
            html: buildCustomerAckHtml(inquiry),
            text: `Thank you ${inquiry.name}, we received your inquiry (${inquiry.id}). Call us at ${BUSINESS_INFO.phoneDisplay} or email ${BUSINESS_INFO.email}.`,
            replyTo: targetEmail,
          });
        } catch {
          customerAckSent = false;
        }
      }
    }
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to send email notification';
  }

  const webhookSent = await sendWebhookAlert(inquiry);

  return {
    sent,
    provider,
    recipient: targetEmail,
    customerAckSent,
    webhookSent,
    ...(error ? { error } : {}),
    timestamp: new Date().toISOString(),
  };
}
