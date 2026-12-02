import { NextRequest, NextResponse } from 'next/server';
import { dispatchInquiryNotifications, getMailConfigStatus } from '@/lib/mailer';
import { isAdminAuthenticated, verifySameOrigin } from '@/lib/security';
import type { CustomerInquiry } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'Forbidden origin' }, { status: 403 });
  }
  if (!isAdminAuthenticated(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const status = getMailConfigStatus();
  if (!status.configured) {
    return NextResponse.json(
      {
        error:
          'No email provider configured. Set SMTP_PASS (Gmail App Password) or RESEND_API_KEY in environment variables.',
      },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const testLead: CustomerInquiry = {
    id: `RMT-TEST-${Date.now().toString().slice(-6)}`,
    createdAt: now,
    updatedAt: now,
    status: 'new',
    name: 'Test Verification Lead',
    company: 'Rainbow Media Tech Diagnostics',
    email: status.targetEmail,
    phone: '+91 86689 98536',
    services: ['Web Development', 'AI and Automation'],
    budget: '₹75,000 – ₹2,00,000 — Scale',
    timeline: 'Immediate (1–2 weeks)',
    description: 'Automated email transport test triggered from the Rainbow Media Tech Live Desk.',
    notes: '',
    telemetry: {
      sessionId: 'diagnostic',
      ipMasked: '127.0.0.•••',
      geo: { city: 'Vasai', region: 'MH', country: 'IN' },
      timezone: 'Asia/Kolkata',
      language: 'en-IN',
      userAgent: 'RMT Diagnostics',
      deviceType: 'desktop',
      browser: 'Diagnostic',
      os: 'Server',
      viewedServices: ['Web Development', 'AI and Automation'],
      timeOnSiteSec: 42,
    },
    emailDelivery: {
      sent: false,
      provider: status.provider,
      recipient: status.targetEmail,
      customerAckSent: false,
      webhookSent: false,
      timestamp: now,
    },
  };

  const result = await dispatchInquiryNotifications(testLead);
  if (!result.sent) {
    return NextResponse.json(
      { error: result.error || 'Email delivery failed', result },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, result });
}
