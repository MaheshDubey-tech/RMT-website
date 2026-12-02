import { NextResponse } from 'next/server';
import { getMailConfigStatus } from '@/lib/mailer';
import { isAdminConfigured } from '@/lib/security';
import { getStorageMode } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  const mail = getMailConfigStatus();
  return NextResponse.json({
    ok: true,
    service: 'rainbow-media-tech',
    timestamp: new Date().toISOString(),
    mail: {
      configured: mail.configured,
      provider: mail.provider,
      webhookConfigured: mail.webhookConfigured,
    },
    storage: getStorageMode(),
    adminConfigured: isAdminConfigured(),
  });
}
