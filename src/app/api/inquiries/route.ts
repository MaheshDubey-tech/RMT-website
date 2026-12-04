import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { BUDGET_OPTIONS, SERVICE_ITEMS, TIMELINE_OPTIONS } from '@/data/catalog';
import { dispatchInquiryNotifications } from '@/lib/mailer';
import { broadcastRealtime } from '@/lib/realtime-bus';
import {
  checkRateLimit,
  cleanText,
  getClientIp,
  isAdminAuthenticated,
  verifySameOrigin,
} from '@/lib/security';
import { listActiveVisitors, listInquiries, saveInquiry, updateInquiry } from '@/lib/storage';
import { extractTelemetry } from '@/lib/telemetry';
import type { CustomerInquiry } from '@/lib/types';

export const dynamic = 'force-dynamic';

const ALLOWED_SERVICES = new Set(SERVICE_ITEMS.map((s) => s.title));
const ALLOWED_BUDGETS = new Set<string>(BUDGET_OPTIONS);
const ALLOWED_TIMELINES = new Set<string>(TIMELINE_OPTIONS);

const InquirySchema = z.object({
  name: z.string().min(2, 'Please enter your name').max(100),
  company: z.string().max(120).optional().default(''),
  email: z.string().email('Please enter a valid email address').max(160),
  phone: z
    .string()
    .max(30)
    .optional()
    .default('')
    .refine(
      (val) => !val || /^[+\d\s().-]{7,25}$/.test(val.trim()),
      'Please enter a valid phone number'
    ),
  services: z.array(z.string().max(80)).max(10).optional().default([]),
  budget: z.string().max(80).optional().default("Let's discuss"),
  timeline: z.string().max(80).optional().default('Flexible / Exploring'),
  description: z.string().max(4000).optional().default(''),
  // Honeypot field — must stay empty for real human submissions
  website: z.string().max(100).optional().default(''),
  // Real-time customer context
  telemetry: z
    .object({
      sessionId: z.string().max(64).optional(),
      timezone: z.string().max(64).optional(),
      language: z.string().max(32).optional(),
      viewport: z.string().max(32).optional(),
      referrer: z.string().max(300).optional(),
      landingUrl: z.string().max(300).optional(),
      utmSource: z.string().max(80).optional(),
      utmMedium: z.string().max(80).optional(),
      utmCampaign: z.string().max(80).optional(),
      viewedServices: z.array(z.string().max(80)).max(20).optional(),
      timeOnSiteSec: z.number().min(0).max(86400).optional(),
    })
    .optional(),
});

export async function GET(request: NextRequest) {
  if (!isAdminAuthenticated(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [inquiries, visitors] = await Promise.all([listInquiries(), listActiveVisitors()]);
  return NextResponse.json({
    inquiries,
    visitors,
    serverTime: new Date().toISOString(),
  });
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'Forbidden origin' }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`inquiry:${ip}`, 6, 15 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many submissions. Please wait ${limit.retryAfterSec}s or call +91 86689 98536 directly.`,
      },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request JSON' }, { status: 400 });
  }

  const parsed = InquirySchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message || 'Invalid form fields';
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  const data = parsed.data;

  // Silent bot trap: pretend success without saving or mailing
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      id: `RMT-BOT-${Date.now()}`,
      emailSent: false,
      message: 'Thank you! Your inquiry has been received.',
    });
  }

  const sanitizedServices = data.services
    .map((s) => cleanText(s, 80))
    .filter((s) => ALLOWED_SERVICES.has(s));

  const budget = ALLOWED_BUDGETS.has(data.budget) ? data.budget : "Let's discuss";
  const timeline = ALLOWED_TIMELINES.has(data.timeline) ? data.timeline : 'Flexible / Exploring';
  const telemetry = extractTelemetry(request, data.telemetry);

  const now = new Date().toISOString();
  const id = `RMT-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${crypto
    .randomBytes(3)
    .toString('hex')
    .toUpperCase()}`;

  const draftInquiry: CustomerInquiry = {
    id,
    createdAt: now,
    updatedAt: now,
    status: 'new',
    name: cleanText(data.name, 100),
    company: cleanText(data.company, 120),
    email: cleanText(data.email, 160).toLowerCase(),
    phone: cleanText(data.phone, 30),
    services: sanitizedServices,
    budget,
    timeline,
    description: cleanText(data.description, 4000),
    notes: '',
    telemetry,
    emailDelivery: {
      sent: false,
      provider: 'none',
      recipient: 'rainbowmt.vasai@gmail.com',
      customerAckSent: false,
      webhookSent: false,
      timestamp: now,
    },
  };

  // Persist the lead before contacting external notification providers. If an
  // email service is unavailable or slow, the inquiry remains available in the
  // Live Desk and its delivery status can be recorded afterward.
  await saveInquiry(draftInquiry);
  const delivery = await dispatchInquiryNotifications(draftInquiry);
  const finalInquiry = (await updateInquiry(id, { emailDelivery: delivery })) ?? {
    ...draftInquiry,
    emailDelivery: delivery,
  };
  broadcastRealtime({ type: 'inquiry:new', data: finalInquiry });

  return NextResponse.json(
    {
      ok: true,
      id: finalInquiry.id,
      createdAt: finalInquiry.createdAt,
      emailSent: delivery.sent,
      provider: delivery.provider,
      customerAckSent: delivery.customerAckSent,
      message: delivery.sent
        ? `Thank you, ${finalInquiry.name}! Your inquiry (${finalInquiry.id}) has been emailed to our team.`
        : `Thank you, ${finalInquiry.name}! Your inquiry (${finalInquiry.id}) was received, but an email alert was not sent. Please use WhatsApp below to follow up.`,
    },
    { status: 201 }
  );
}
