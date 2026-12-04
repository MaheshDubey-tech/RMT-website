import fs from 'node:fs/promises';
import path from 'node:path';
import type { CustomerInquiry, InquiryStatus, LiveVisitor } from './types';

interface StoreData {
  inquiries: CustomerInquiry[];
  visitors: Record<string, LiveVisitor>;
}

const MAX_INQUIRIES = 500;
const VISITOR_TTL_MS = 90_000; // 90 seconds active window

const globalForStore = globalThis as unknown as {
  __rmtMemoryStore?: StoreData;
};

function getStorePath(): string {
  const isVercel = Boolean(process.env.VERCEL);
  if (isVercel) {
    return '/tmp/rmt-store.json';
  }
  return path.join(process.cwd(), '.data', 'rmt-store.json');
}

function getKvConfig(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return { url: url.replace(/\/$/, ''), token };
  return null;
}

async function kvCommand(args: (string | number)[]): Promise<unknown> {
  const kv = getKvConfig();
  if (!kv) return null;
  const res = await fetch(kv.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kv.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`KV request failed with ${res.status}`);
  }
  const data = (await res.json()) as { result?: unknown };
  return data.result ?? null;
}

async function readLocalStore(): Promise<StoreData> {
  if (globalForStore.__rmtMemoryStore) {
    return globalForStore.__rmtMemoryStore;
  }
  const filePath = getStorePath();
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const store: StoreData = {
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      visitors: parsed.visitors && typeof parsed.visitors === 'object' ? parsed.visitors : {},
    };
    globalForStore.__rmtMemoryStore = store;
    return store;
  } catch {
    const empty: StoreData = { inquiries: [], visitors: {} };
    globalForStore.__rmtMemoryStore = empty;
    return empty;
  }
}

async function writeLocalStore(store: StoreData): Promise<void> {
  globalForStore.__rmtMemoryStore = store;
  const filePath = getStorePath();
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(store, null, 2), 'utf8');
  } catch {
    // Graceful fallback to in-memory store if FS write fails
  }
}

function pruneVisitors(visitors: Record<string, LiveVisitor>): Record<string, LiveVisitor> {
  const cutoff = Date.now() - VISITOR_TTL_MS;
  const active: Record<string, LiveVisitor> = {};
  for (const [id, v] of Object.entries(visitors)) {
    const ts = Date.parse(v.lastSeenAt);
    if (!Number.isNaN(ts) && ts >= cutoff) {
      active[id] = v;
    }
  }
  return active;
}

export function getStorageMode(): 'kv' | 'local-file' | 'ephemeral-tmp' {
  if (getKvConfig()) return 'kv';
  return process.env.VERCEL ? 'ephemeral-tmp' : 'local-file';
}

export async function saveInquiry(inquiry: CustomerInquiry): Promise<void> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const existingRaw = (await kvCommand(['GET', 'rmt:inquiries'])) as string | null;
      const existing: CustomerInquiry[] = existingRaw ? JSON.parse(existingRaw) : [];
      const updated = [inquiry, ...existing].slice(0, MAX_INQUIRIES);
      await kvCommand(['SET', 'rmt:inquiries', JSON.stringify(updated)]);
      return;
    } catch {
      // Fallback to local store
    }
  }

  const store = await readLocalStore();
  store.inquiries = [inquiry, ...store.inquiries].slice(0, MAX_INQUIRIES);
  await writeLocalStore(store);
}

export async function listInquiries(): Promise<CustomerInquiry[]> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const existingRaw = (await kvCommand(['GET', 'rmt:inquiries'])) as string | null;
      return existingRaw ? (JSON.parse(existingRaw) as CustomerInquiry[]) : [];
    } catch {
      // Fallback
    }
  }
  const store = await readLocalStore();
  return store.inquiries;
}

export async function updateInquiry(
  id: string,
  patch: {
    status?: InquiryStatus;
    notes?: string;
    emailDelivery?: CustomerInquiry['emailDelivery'];
  }
): Promise<CustomerInquiry | null> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const existingRaw = (await kvCommand(['GET', 'rmt:inquiries'])) as string | null;
      const list: CustomerInquiry[] = existingRaw ? JSON.parse(existingRaw) : [];
      const idx = list.findIndex((item) => item.id === id);
      if (idx === -1) return null;
      const current = list[idx];
      const updatedItem: CustomerInquiry = {
        ...current,
        ...(patch.status ? { status: patch.status } : {}),
        ...(typeof patch.notes === 'string' ? { notes: patch.notes } : {}),
        ...(patch.emailDelivery ? { emailDelivery: patch.emailDelivery } : {}),
        updatedAt: new Date().toISOString(),
      };
      list[idx] = updatedItem;
      await kvCommand(['SET', 'rmt:inquiries', JSON.stringify(list)]);
      return updatedItem;
    } catch {
      // Fallback
    }
  }

  const store = await readLocalStore();
  const idx = store.inquiries.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  const current = store.inquiries[idx];
  const updatedItem: CustomerInquiry = {
    ...current,
    ...(patch.status ? { status: patch.status } : {}),
    ...(typeof patch.notes === 'string' ? { notes: patch.notes } : {}),
    ...(patch.emailDelivery ? { emailDelivery: patch.emailDelivery } : {}),
    updatedAt: new Date().toISOString(),
  };
  store.inquiries[idx] = updatedItem;
  await writeLocalStore(store);
  return updatedItem;
}

export async function upsertVisitor(visitor: LiveVisitor): Promise<LiveVisitor[]> {
  const kv = getKvConfig();
  if (kv) {
    try {
      await kvCommand([
        'SET',
        `rmt:visitor:${visitor.sessionId}`,
        JSON.stringify(visitor),
        'EX',
        90,
      ]);
      const keys = (await kvCommand(['KEYS', 'rmt:visitor:*'])) as string[] | null;
      if (Array.isArray(keys) && keys.length > 0) {
        const values = await Promise.all(
          keys.slice(0, 100).map((k) => kvCommand(['GET', k]) as Promise<string | null>)
        );
        return values
          .filter((v): v is string => Boolean(v))
          .map((v) => JSON.parse(v) as LiveVisitor)
          .sort((a, b) => Date.parse(b.lastSeenAt) - Date.parse(a.lastSeenAt));
      }
      return [visitor];
    } catch {
      // Fallback
    }
  }

  const store = await readLocalStore();
  store.visitors = pruneVisitors(store.visitors);
  store.visitors[visitor.sessionId] = visitor;
  await writeLocalStore(store);
  return Object.values(store.visitors).sort(
    (a, b) => Date.parse(b.lastSeenAt) - Date.parse(a.lastSeenAt)
  );
}

export async function listActiveVisitors(): Promise<LiveVisitor[]> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const keys = (await kvCommand(['KEYS', 'rmt:visitor:*'])) as string[] | null;
      if (Array.isArray(keys) && keys.length > 0) {
        const values = await Promise.all(
          keys.slice(0, 100).map((k) => kvCommand(['GET', k]) as Promise<string | null>)
        );
        return values
          .filter((v): v is string => Boolean(v))
          .map((v) => JSON.parse(v) as LiveVisitor)
          .sort((a, b) => Date.parse(b.lastSeenAt) - Date.parse(a.lastSeenAt));
      }
      return [];
    } catch {
      // Fallback
    }
  }

  const store = await readLocalStore();
  store.visitors = pruneVisitors(store.visitors);
  return Object.values(store.visitors).sort(
    (a, b) => Date.parse(b.lastSeenAt) - Date.parse(a.lastSeenAt)
  );
}
