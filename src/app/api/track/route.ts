import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { broadcastRealtime } from '@/lib/realtime-bus';
import { checkRateLimit, cleanText, getClientIp, verifySameOrigin } from '@/lib/security';
import { listActiveVisitors, upsertVisitor } from '@/lib/storage';
import { extractTelemetry } from '@/lib/telemetry';

export const dynamic = 'force-dynamic';

const TrackSchema = z.object({
  sessionId: z.string().min(4).max(64),
  currentView: z.string().min(1).max(80),
  currentServiceTitle: z.string().max(100).optional(),
  viewedServices: z.array(z.string().max(80)).max(20).optional(),
  timezone: z.string().max(64).optional(),
  language: z.string().max(32).optional(),
  viewport: z.string().max(32).optional(),
  referrer: z.string().max(300).optional(),
  landingUrl: z.string().max(300).optional(),
  utmSource: z.string().max(80).optional(),
  timeOnSiteSec: z.number().min(0).max(86400).optional(),
});

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'Forbidden origin' }, { status: 403 });
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`track:${ip}`, 90, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = TrackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid tracking payload' }, { status: 400 });
  }

  const data = parsed.data;
  const telemetry = extractTelemetry(request, data);
  const existing = (await listActiveVisitors()).find((v) => v.sessionId === telemetry.sessionId);
  const now = new Date().toISOString();

  const visitor = {
    sessionId: telemetry.sessionId,
    firstSeenAt: existing?.firstSeenAt || now,
    lastSeenAt: now,
    currentView: cleanText(data.currentView, 80),
    ...(data.currentServiceTitle
      ? { currentServiceTitle: cleanText(data.currentServiceTitle, 100) }
      : {}),
    viewedServices: telemetry.viewedServices,
    ipMasked: telemetry.ipMasked,
    geo: {
      city: telemetry.geo.city,
      region: telemetry.geo.region,
      country: telemetry.geo.country,
    },
    deviceType: telemetry.deviceType,
    browser: telemetry.browser,
    os: telemetry.os,
    viewport: telemetry.viewport,
    timezone: telemetry.timezone,
    referrer: telemetry.referrer,
    utmSource: telemetry.utmSource,
    timeOnSiteSec: telemetry.timeOnSiteSec,
  };

  const activeVisitors = await upsertVisitor(visitor);
  broadcastRealtime({ type: 'visitor:update', data: { count: activeVisitors.length, visitor } });

  return NextResponse.json({ ok: true, activeCount: activeVisitors.length });
}
