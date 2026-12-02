'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Download,
  Globe,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Monitor,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react';
import { BUSINESS_INFO } from '@/data/catalog';
import type { CustomerInquiry, InquiryStatus, LiveVisitor } from '@/lib/types';

interface HealthInfo {
  mail: {
    configured: boolean;
    provider: 'resend' | 'smtp' | 'none';
    webhookConfigured: boolean;
  };
  storage: string;
  adminConfigured: boolean;
}

const STATUS_BADGE: Record<InquiryStatus, string> = {
  new: 'bg-[#FBE46D] text-[#3A3550]',
  contacted: 'bg-sky-100 text-sky-900',
  qualified: 'bg-emerald-100 text-emerald-900',
  proposal: 'bg-purple-100 text-purple-900',
  won: 'bg-emerald-700 text-white',
  archived: 'bg-stone-200 text-stone-700',
};

function sanitizeCsvCell(val: string): string {
  const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function AdminDashboard() {
  const [authChecked, setAuthChecked] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [inquiries, setInquiries] = useState<CustomerInquiry[]>([]);
  const [visitors, setVisitors] = useState<LiveVisitor[]>([]);
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<InquiryStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [savingPatch, setSavingPatch] = useState(false);
  const [testMailMsg, setTestMailMsg] = useState<string | null>(null);
  const [sseConnected, setSseConnected] = useState(false);
  const [lastSync, setLastSync] = useState<string>('');

  const fetchAuthAndHealth = useCallback(async () => {
    try {
      const [authRes, healthRes] = await Promise.all([
        fetch('/api/admin/auth', { cache: 'no-store' }),
        fetch('/api/health', { cache: 'no-store' }),
      ]);
      if (authRes.ok) {
        const a = (await authRes.json()) as { configured: boolean; authenticated: boolean };
        setConfigured(a.configured);
        setAuthenticated(a.authenticated);
      }
      if (healthRes.ok) {
        const h = (await healthRes.json()) as HealthInfo;
        setHealth(h);
      }
    } finally {
      setAuthChecked(true);
    }
  }, []);

  const fetchData = useCallback(async () => {
    const res = await fetch('/api/inquiries', { cache: 'no-store' });
    if (res.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (!res.ok) return;
    const data = (await res.json()) as {
      inquiries: CustomerInquiry[];
      visitors: LiveVisitor[];
      serverTime: string;
    };
    setInquiries(data.inquiries);
    setVisitors(data.visitors);
    setLastSync(new Date().toLocaleTimeString());
    setSelectedId((curr) => curr ?? data.inquiries[0]?.id ?? null);
  }, []);

  useEffect(() => {
    fetchAuthAndHealth();
  }, [fetchAuthAndHealth]);

  useEffect(() => {
    if (!authenticated) return;
    fetchData();

    // Real-time SSE stream
    const es = new EventSource('/api/inquiries/stream');
    es.onopen = () => setSseConnected(true);
    es.onerror = () => setSseConnected(false);
    es.onmessage = (evt) => {
      try {
        const parsed = JSON.parse(evt.data) as { type: string; data: unknown };
        if (parsed.type === 'inquiry:new') {
          const item = parsed.data as CustomerInquiry;
          setInquiries((prev) =>
            prev.some((x) => x.id === item.id) ? prev : [item, ...prev]
          );
          setSelectedId((curr) => curr ?? item.id);
        } else if (parsed.type === 'inquiry:updated') {
          const item = parsed.data as CustomerInquiry;
          setInquiries((prev) => prev.map((x) => (x.id === item.id ? item : x)));
        } else if (parsed.type === 'visitor:update') {
          fetchData();
        }
      } catch {
        // Ignore malformed ping
      }
    };

    // Adaptive polling backup for multi-instance serverless environments
    const poll = window.setInterval(fetchData, 5000);
    return () => {
      es.close();
      window.clearInterval(poll);
    };
  }, [authenticated, fetchData]);

  const selectedInquiry = useMemo(
    () => inquiries.find((i) => i.id === selectedId) || null,
    [inquiries, selectedId]
  );

  useEffect(() => {
    setNoteDraft(selectedInquiry?.notes || '');
  }, [selectedInquiry]);

  const filteredInquiries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.services.some((s) => s.toLowerCase().includes(q)) ||
        (item.telemetry.geo.city || '').toLowerCase().includes(q)
      );
    });
  }, [inquiries, statusFilter, search]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setAuthError(data.error || 'Invalid credentials');
        return;
      }
      setPassword('');
      setAuthenticated(true);
    } catch {
      setAuthError('Network error during sign-in');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setAuthenticated(false);
  };

  const handleUpdateInquiry = async (
    id: string,
    patch: { status?: InquiryStatus; notes?: string }
  ) => {
    setSavingPatch(true);
    try {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        const data = (await res.json()) as { inquiry: CustomerInquiry };
        setInquiries((prev) =>
          prev.map((item) => (item.id === id ? data.inquiry : item))
        );
      }
    } finally {
      setSavingPatch(false);
    }
  };

  const handleTestEmail = async () => {
    setTestMailMsg('Sending test email...');
    try {
      const res = await fetch('/api/admin/test-email', { method: 'POST' });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        setTestMailMsg(`Test email delivered to ${BUSINESS_INFO.email}`);
      } else {
        setTestMailMsg(data.error || 'Test email failed');
      }
    } catch {
      setTestMailMsg('Failed to reach mail endpoint');
    }
  };

  const exportCsv = () => {
    const headers = [
      'ID',
      'Created',
      'Status',
      'Name',
      'Company',
      'Email',
      'Phone',
      'Services',
      'Budget',
      'Timeline',
      'City',
      'Country',
      'Device',
      'TimeOnSiteSec',
      'Description',
    ];
    const rows = filteredInquiries.map((i) =>
      [
        i.id,
        i.createdAt,
        i.status,
        i.name,
        i.company,
        i.email,
        i.phone,
        i.services.join('; '),
        i.budget,
        i.timeline,
        i.telemetry.geo.city || '',
        i.telemetry.geo.country || '',
        `${i.telemetry.deviceType} (${i.telemetry.os}/${i.telemetry.browser})`,
        String(i.telemetry.timeOnSiteSec),
        i.description,
      ]
        .map(sanitizeCsvCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rmt-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F0E4] text-[#3A3550]">
        <div className="font-mono-tech text-xs uppercase tracking-[0.14em]">
          Loading Live Customer Desk...
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#F7F0E4] px-4 py-12 text-[#3A3550]">
        <div className="mx-auto max-w-md rounded-2xl border border-[#3A3550]/20 bg-[#FAF4E8] shadow-xl overflow-hidden">
          <div className="rmt-rainbow-bar" />
          <div className="p-8">
            <Link
              href="/"
              className="font-mono-tech inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.1em] text-[#3A3550]/70 hover:text-[#3A3550]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to 3D Website
            </Link>

            <div className="mt-6 flex items-center gap-2.5">
              <Lock className="h-5 w-5" />
              <h1 className="font-display text-3xl font-semibold uppercase">
                RMT Live Customer Desk
              </h1>
            </div>
            <p className="mt-2 text-sm text-[#3A3550]/75">
              Protected real-time lead notifications, active customer sessions, and email diagnostics for{' '}
              <strong>{BUSINESS_INFO.name}</strong>.
            </p>

            {!configured ? (
              <div className="mt-6 rounded-xl border border-amber-400/60 bg-amber-50 p-4 text-sm text-amber-950">
                <p className="font-semibold">Admin Password Not Configured</p>
                <p className="mt-1.5 text-xs leading-relaxed">
                  Add <code className="rounded bg-amber-200/70 px-1">ADMIN_PASSWORD</code> in your{' '}
                  <code>.env.local</code> or Vercel Environment Variables to unlock the Live Customer Desk.
                </p>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <label className="block">
                  <span className="font-mono-tech mb-1.5 block text-[11px] uppercase tracking-[0.1em]">
                    Admin Password
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full rounded-lg border border-[#3A3550]/30 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#3A3550]"
                  />
                </label>

                {authError && (
                  <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loggingIn}
                  className="font-display h-12 w-full rounded-full bg-[#3A3550] text-base font-medium uppercase tracking-[0.16em] text-[#F7F0E4] transition hover:bg-[#2a2640] disabled:opacity-60"
                >
                  {loggingIn ? 'Verifying...' : 'Unlock Live Desk →'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F0E4] text-[#3A3550]">
      <div className="rmt-rainbow-bar" />

      <header className="border-b border-[#3A3550]/15 bg-[#FAF4E8] px-4 py-4 md:px-8">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="font-mono-tech inline-flex items-center gap-1.5 rounded-full border border-[#3A3550]/30 px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] hover:bg-[#3A3550] hover:text-[#F7F0E4]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              3D Site
            </Link>
            <div>
              <h1 className="font-display text-2xl font-semibold uppercase md:text-3xl">
                Rainbow Media Tech — Live Customer Desk
              </h1>
              <div className="font-mono-tech flex flex-wrap items-center gap-3 text-[11px] text-[#3A3550]/70">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      sseConnected ? 'bg-emerald-600 animate-pulse' : 'bg-amber-500'
                    }`}
                  />
                  {sseConnected ? 'Real-time stream active' : 'Live sync polling'}
                </span>
                {lastSync && <span>Last sync: {lastSync}</span>}
                <span>Target mail: {BUSINESS_INFO.email}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTestEmail}
              className="font-mono-tech inline-flex items-center gap-1.5 rounded-full border border-[#3A3550]/30 bg-white px-3.5 py-1.5 text-[11px] uppercase tracking-[0.08em] hover:bg-[#3A3550] hover:text-[#F7F0E4]"
            >
              <Send className="h-3.5 w-3.5" />
              Test Mail
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="font-mono-tech inline-flex items-center gap-1.5 rounded-full border border-[#3A3550]/30 bg-white px-3.5 py-1.5 text-[11px] uppercase tracking-[0.08em] hover:bg-[#3A3550] hover:text-[#F7F0E4]"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={fetchData}
              className="font-mono-tech inline-flex items-center gap-1.5 rounded-full border border-[#3A3550]/30 bg-white px-3.5 py-1.5 text-[11px] uppercase tracking-[0.08em] hover:bg-[#3A3550] hover:text-[#F7F0E4]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="font-mono-tech inline-flex items-center gap-1.5 rounded-full bg-[#3A3550] px-3.5 py-1.5 text-[11px] uppercase tracking-[0.08em] text-[#F7F0E4]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1360px] space-y-6 px-4 py-6 md:px-8">
        {testMailMsg && (
          <div className="rounded-lg border border-[#3A3550]/20 bg-[#FAF4E8] px-4 py-2.5 text-sm">
            {testMailMsg}
          </div>
        )}

        {/* Health & KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-[#3A3550]/15 bg-[#FAF4E8] p-4">
            <div className="font-mono-tech flex items-center justify-between text-[11px] uppercase tracking-[0.1em] text-[#3A3550]/70">
              <span>Live Visitors Now</span>
              <Activity className="h-4 w-4 text-emerald-700" />
            </div>
            <div className="font-display mt-2 text-4xl font-semibold">{visitors.length}</div>
            <div className="mt-1 text-xs text-[#3A3550]/70">Active in last 90 seconds</div>
          </div>

          <div className="rounded-xl border border-[#3A3550]/15 bg-[#FAF4E8] p-4">
            <div className="font-mono-tech flex items-center justify-between text-[11px] uppercase tracking-[0.1em] text-[#3A3550]/70">
              <span>Total Leads</span>
              <Users className="h-4 w-4" />
            </div>
            <div className="font-display mt-2 text-4xl font-semibold">{inquiries.length}</div>
            <div className="mt-1 text-xs text-[#3A3550]/70">
              {inquiries.filter((i) => i.status === 'new').length} awaiting first response
            </div>
          </div>

          <div className="rounded-xl border border-[#3A3550]/15 bg-[#FAF4E8] p-4">
            <div className="font-mono-tech flex items-center justify-between text-[11px] uppercase tracking-[0.1em] text-[#3A3550]/70">
              <span>Email Transport</span>
              <Mail className="h-4 w-4" />
            </div>
            <div className="font-display mt-2 text-2xl font-semibold uppercase">
              {health?.mail.configured ? `${health.mail.provider} Ready` : 'Not Configured'}
            </div>
            <div className="mt-1 text-xs text-[#3A3550]/70">
              {health?.mail.configured
                ? `Delivers to ${BUSINESS_INFO.email}`
                : 'Set SMTP_PASS or RESEND_API_KEY in Vercel'}
            </div>
          </div>

          <div className="rounded-xl border border-[#3A3550]/15 bg-[#FAF4E8] p-4">
            <div className="font-mono-tech flex items-center justify-between text-[11px] uppercase tracking-[0.1em] text-[#3A3550]/70">
              <span>Security &amp; Store</span>
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
            </div>
            <div className="font-display mt-2 text-2xl font-semibold uppercase">
              {health?.storage || 'Active'}
            </div>
            <div className="mt-1 text-xs text-[#3A3550]/70">
              CSP, Rate Limit, Origin &amp; HMAC Session active
            </div>
          </div>
        </div>

        {/* Live Visitors Feed */}
        <section className="rounded-xl border border-[#3A3550]/15 bg-[#FAF4E8] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold uppercase">
              Real-Time Active Customers on Site ({visitors.length})
            </h2>
            <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#3A3550]/65">
              Auto-updates every few seconds
            </span>
          </div>

          {visitors.length === 0 ? (
            <p className="text-sm text-[#3A3550]/65">
              No active visitor heartbeats in the last 90 seconds. Open the homepage in another tab to watch real-time tracking live.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {visitors.map((v) => (
                <div
                  key={v.sessionId}
                  className="rounded-lg border border-[#3A3550]/15 bg-white/80 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      {v.deviceType === 'mobile' ? (
                        <Smartphone className="h-3.5 w-3.5" />
                      ) : (
                        <Monitor className="h-3.5 w-3.5" />
                      )}
                      {v.os} · {v.browser}
                    </span>
                    <span className="font-mono-tech rounded bg-[#FBE46D] px-2 py-0.5 text-[10px] uppercase">
                      {v.currentView}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[#3A3550]/75">
                    <Globe className="h-3 w-3" />
                    {[v.geo.city, v.geo.region, v.geo.country].filter(Boolean).join(', ') ||
                      'Local / Unknown'}
                    <span>· {v.timeOnSiteSec}s on site</span>
                  </div>
                  {v.viewedServices.length > 0 && (
                    <div className="mt-1.5 truncate text-[11px] text-[#3A3550]/70">
                      Viewed: {v.viewedServices.join(' → ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Inquiries Master-Detail */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_1.2fr]">
          {/* List */}
          <section className="rounded-xl border border-[#3A3550]/15 bg-[#FAF4E8] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold uppercase">
                Customer Inquiries ({filteredInquiries.length})
              </h2>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone, city..."
                className="w-full rounded-full border border-[#3A3550]/25 bg-white px-3.5 py-1.5 text-xs outline-none sm:w-52"
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {(['all', 'new', 'contacted', 'qualified', 'proposal', 'won', 'archived'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`font-mono-tech rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.08em] ${
                      statusFilter === st
                        ? 'bg-[#3A3550] text-[#F7F0E4]'
                        : 'border border-[#3A3550]/25 bg-white/70'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>

            <div className="mt-4 max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
              {filteredInquiries.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#3A3550]/65">
                  No customer inquiries yet.
                </p>
              ) : (
                filteredInquiries.map((item) => {
                  const active = item.id === selectedInquiry?.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className={`w-full rounded-lg border p-3.5 text-left transition ${
                        active
                          ? 'border-[#3A3550] bg-white shadow-sm'
                          : 'border-[#3A3550]/15 bg-white/60 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-medium text-[15px]">
                            {item.name}
                            {item.company ? ` · ${item.company}` : ''}
                          </div>
                          <div className="font-mono-tech text-[11px] text-[#3A3550]/65">
                            {item.email} {item.phone ? `· ${item.phone}` : ''}
                          </div>
                        </div>
                        <span
                          className={`font-mono-tech shrink-0 rounded-full px-2.5 py-0.5 text-[10px] uppercase ${STATUS_BADGE[item.status]}`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#3A3550]/70">
                        <span>{item.services.join(', ') || 'General Inquiry'}</span>
                        <span>{new Date(item.createdAt).toLocaleString()}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Inspector */}
          <section className="rounded-xl border border-[#3A3550]/15 bg-[#FAF4E8] p-5">
            {!selectedInquiry ? (
              <div className="flex h-64 items-center justify-center text-sm text-[#3A3550]/65">
                Select a customer inquiry to inspect real-time details.
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#3A3550]/15 pb-4">
                  <div>
                    <div className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#3A3550]/65">
                      Lead ID · {selectedInquiry.id}
                    </div>
                    <h3 className="font-display mt-1 text-3xl font-semibold uppercase">
                      {selectedInquiry.name}
                    </h3>
                    {selectedInquiry.company && (
                      <p className="text-sm text-[#3A3550]/75">{selectedInquiry.company}</p>
                    )}
                  </div>

                  <select
                    aria-label="Update inquiry status"
                    value={selectedInquiry.status}
                    disabled={savingPatch}
                    onChange={(e) =>
                      handleUpdateInquiry(selectedInquiry.id, {
                        status: e.target.value as InquiryStatus,
                      })
                    }
                    className="font-mono-tech rounded-full border border-[#3A3550]/35 bg-white px-4 py-1.5 text-xs uppercase"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="proposal">Proposal Sent</option>
                    <option value="won">Won</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                      `Re: ${BUSINESS_INFO.name} Inquiry (${selectedInquiry.id})`
                    )}`}
                    className="font-mono-tech inline-flex items-center gap-1.5 rounded-full bg-[#3A3550] px-4 py-2 text-[11px] uppercase tracking-[0.08em] text-[#F7F0E4]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {selectedInquiry.email}
                  </a>
                  {selectedInquiry.phone && (
                    <>
                      <a
                        href={`tel:${selectedInquiry.phone}`}
                        className="font-mono-tech inline-flex items-center gap-1.5 rounded-full border border-[#3A3550]/30 bg-white px-4 py-2 text-[11px] uppercase tracking-[0.08em]"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        {selectedInquiry.phone}
                      </a>
                      <a
                        href={`https://wa.me/${selectedInquiry.phone.replace(/[^\d]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono-tech inline-flex items-center gap-1.5 rounded-full border border-emerald-700/40 bg-emerald-50 px-4 py-2 text-[11px] uppercase tracking-[0.08em] text-emerald-900"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    </>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-lg bg-white/80 p-4 text-sm">
                  <div>
                    <div className="font-mono-tech text-[10px] uppercase text-[#3A3550]/60">
                      Budget
                    </div>
                    <div className="font-medium">{selectedInquiry.budget}</div>
                  </div>
                  <div>
                    <div className="font-mono-tech text-[10px] uppercase text-[#3A3550]/60">
                      Timeline
                    </div>
                    <div className="font-medium">{selectedInquiry.timeline}</div>
                  </div>
                  <div className="col-span-2">
                    <div className="font-mono-tech text-[10px] uppercase text-[#3A3550]/60">
                      Requested Services
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {(selectedInquiry.services.length > 0
                        ? selectedInquiry.services
                        : ['General Consultation']
                      ).map((s) => (
                        <span
                          key={s}
                          className="font-mono-tech rounded-full bg-[#FBE46D] px-2.5 py-0.5 text-[10.5px]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-lg bg-white/80 p-4">
                  <div className="font-mono-tech mb-1 text-[10px] uppercase text-[#3A3550]/60">
                    Project Description
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">
                    {selectedInquiry.description || 'No description provided.'}
                  </p>
                </div>

                <div className="rounded-lg bg-[#EFE5D2] p-4 text-xs leading-relaxed">
                  <div className="font-mono-tech mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.1em]">
                    Real-Time Customer Intelligence
                  </div>
                  <div>
                    <strong>Location:</strong>{' '}
                    {[
                      selectedInquiry.telemetry.geo.city,
                      selectedInquiry.telemetry.geo.region,
                      selectedInquiry.telemetry.geo.country,
                    ]
                      .filter(Boolean)
                      .join(', ') || 'Unknown / Local'}
                  </div>
                  <div>
                    <strong>Device &amp; Screen:</strong> {selectedInquiry.telemetry.deviceType} ·{' '}
                    {selectedInquiry.telemetry.os} / {selectedInquiry.telemetry.browser}{' '}
                    {selectedInquiry.telemetry.viewport
                      ? `(${selectedInquiry.telemetry.viewport})`
                      : ''}
                  </div>
                  <div>
                    <strong>Timezone / Lang:</strong>{' '}
                    {selectedInquiry.telemetry.timezone || 'Unknown'} ·{' '}
                    {selectedInquiry.telemetry.language || 'Unknown'}
                  </div>
                  <div>
                    <strong>Services Explored:</strong>{' '}
                    {selectedInquiry.telemetry.viewedServices.join(' → ') || 'Direct inquiry'}
                  </div>
                  <div>
                    <strong>Time on Site:</strong> {selectedInquiry.telemetry.timeOnSiteSec}s ·{' '}
                    <strong>Referrer:</strong> {selectedInquiry.telemetry.referrer || 'Direct'}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <strong>Mail Status:</strong>{' '}
                    {selectedInquiry.emailDelivery.sent
                      ? `Delivered via ${selectedInquiry.emailDelivery.provider}`
                      : selectedInquiry.emailDelivery.error || 'Logged locally (configure SMTP/Resend for email)'}
                  </div>
                </div>

                <div>
                  <label className="block">
                    <span className="font-mono-tech mb-1 block text-[10.5px] uppercase tracking-[0.1em]">
                      Internal Follow-up Notes
                    </span>
                    <textarea
                      rows={3}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Call outcome, quote sent, next follow-up date..."
                      className="w-full rounded-lg border border-[#3A3550]/25 bg-white p-3 text-sm outline-none"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={savingPatch}
                    onClick={() =>
                      handleUpdateInquiry(selectedInquiry.id, { notes: noteDraft })
                    }
                    className="font-mono-tech mt-2 rounded-full bg-[#3A3550] px-4 py-1.5 text-[11px] uppercase tracking-[0.1em] text-[#F7F0E4]"
                  >
                    {savingPatch ? 'Saving...' : 'Save Notes'}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
