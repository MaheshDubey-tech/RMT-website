import type { NextRequest } from 'next/server';
import { cleanText, getClientIp } from './security';
import type { CustomerTelemetry } from './types';

export function maskIp(ip: string): string {
  if (!ip || ip === 'unknown') return 'unknown';
  if (ip.includes(':')) {
    const parts = ip.split(':');
    return parts.slice(0, 3).join(':') + ':••••';
  }
  const parts = ip.split('.');
  if (parts.length === 4) {
    return `${parts[0]}.${parts[1]}.${parts[2]}.•••`;
  }
  return ip;
}

export function parseUserAgent(ua: string): {
  deviceType: 'mobile' | 'tablet' | 'desktop';
  browser: string;
  os: string;
} {
  const lower = ua.toLowerCase();
  let deviceType: 'mobile' | 'tablet' | 'desktop' = 'desktop';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    deviceType = 'tablet';
  } else if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) {
    deviceType = 'mobile';
  }

  let browser = 'Unknown';
  if (lower.includes('edg/')) browser = 'Edge';
  else if (lower.includes('opr/') || lower.includes('opera')) browser = 'Opera';
  else if (lower.includes('chrome/') && !lower.includes('edg/')) browser = 'Chrome';
  else if (lower.includes('safari/') && !lower.includes('chrome/')) browser = 'Safari';
  else if (lower.includes('firefox/')) browser = 'Firefox';

  let os = 'Unknown';
  if (lower.includes('iphone') || lower.includes('ipad')) os = 'iOS';
  else if (lower.includes('android')) os = 'Android';
  else if (lower.includes('mac os x') || lower.includes('macintosh')) os = 'macOS';
  else if (lower.includes('windows')) os = 'Windows';
  else if (lower.includes('linux')) os = 'Linux';

  return { deviceType, browser, os };
}

function safeDecodeHeader(val: string | null): string | undefined {
  if (!val) return undefined;
  try {
    return cleanText(decodeURIComponent(val), 120);
  } catch {
    return cleanText(val, 120);
  }
}

export interface ClientContextInput {
  sessionId?: string;
  timezone?: string;
  language?: string;
  viewport?: string;
  referrer?: string;
  landingUrl?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  viewedServices?: string[];
  timeOnSiteSec?: number;
}

export function extractTelemetry(
  request: NextRequest,
  clientCtx?: ClientContextInput
): CustomerTelemetry {
  const rawIp = getClientIp(request);
  const ua = cleanText(request.headers.get('user-agent') || 'Unknown', 300);
  const parsed = parseUserAgent(ua);

  // Vercel automatically injects x-vercel-ip-* headers in production
  const city = safeDecodeHeader(request.headers.get('x-vercel-ip-city'));
  const region = safeDecodeHeader(request.headers.get('x-vercel-ip-country-region'));
  const country = safeDecodeHeader(request.headers.get('x-vercel-ip-country'));
  const latitude = safeDecodeHeader(request.headers.get('x-vercel-ip-latitude'));
  const longitude = safeDecodeHeader(request.headers.get('x-vercel-ip-longitude'));

  const viewedServices = Array.isArray(clientCtx?.viewedServices)
    ? clientCtx.viewedServices.slice(0, 20).map((s) => cleanText(String(s), 80)).filter(Boolean)
    : [];

  return {
    sessionId: cleanText(clientCtx?.sessionId || 'anon', 64) || 'anon',
    ipMasked: maskIp(rawIp),
    geo: {
      ...(city ? { city } : {}),
      ...(region ? { region } : {}),
      ...(country ? { country } : {}),
      ...(latitude ? { latitude } : {}),
      ...(longitude ? { longitude } : {}),
    },
    timezone: clientCtx?.timezone ? cleanText(clientCtx.timezone, 64) : undefined,
    language: clientCtx?.language
      ? cleanText(clientCtx.language, 32)
      : cleanText(request.headers.get('accept-language')?.split(',')[0] || '', 32) || undefined,
    userAgent: ua,
    deviceType: parsed.deviceType,
    browser: parsed.browser,
    os: parsed.os,
    viewport: clientCtx?.viewport ? cleanText(clientCtx.viewport, 32) : undefined,
    referrer: clientCtx?.referrer
      ? cleanText(clientCtx.referrer, 300)
      : cleanText(request.headers.get('referer') || '', 300) || undefined,
    landingUrl: clientCtx?.landingUrl ? cleanText(clientCtx.landingUrl, 300) : undefined,
    utmSource: clientCtx?.utmSource ? cleanText(clientCtx.utmSource, 80) : undefined,
    utmMedium: clientCtx?.utmMedium ? cleanText(clientCtx.utmMedium, 80) : undefined,
    utmCampaign: clientCtx?.utmCampaign ? cleanText(clientCtx.utmCampaign, 80) : undefined,
    viewedServices,
    timeOnSiteSec:
      typeof clientCtx?.timeOnSiteSec === 'number' && Number.isFinite(clientCtx.timeOnSiteSec)
        ? Math.max(0, Math.min(86400, Math.round(clientCtx.timeOnSiteSec)))
        : 0,
  };
}
