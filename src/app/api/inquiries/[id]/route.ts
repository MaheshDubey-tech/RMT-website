import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { broadcastRealtime } from '@/lib/realtime-bus';
import { cleanText, isAdminAuthenticated, verifySameOrigin } from '@/lib/security';
import { updateInquiry } from '@/lib/storage';

export const dynamic = 'force-dynamic';

const PatchSchema = z.object({
  status: z.enum(['new', 'contacted', 'qualified', 'proposal', 'won', 'archived']).optional(),
  notes: z.string().max(2000).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: 'Forbidden origin' }, { status: 403 });
  }
  if (!isAdminAuthenticated(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json({ error: 'Invalid inquiry ID' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid update payload' }, { status: 400 });
  }

  const updated = await updateInquiry(cleanText(id, 64), {
    ...(parsed.data.status ? { status: parsed.data.status } : {}),
    ...(typeof parsed.data.notes === 'string'
      ? { notes: cleanText(parsed.data.notes, 2000) }
      : {}),
  });

  if (!updated) {
    return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
  }

  broadcastRealtime({ type: 'inquiry:updated', data: updated });
  return NextResponse.json({ ok: true, inquiry: updated });
}
