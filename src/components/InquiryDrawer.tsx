'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
  X,
} from 'lucide-react';
import {
  BUDGET_OPTIONS,
  BUSINESS_INFO,
  SERVICE_ITEMS,
  TIMELINE_OPTIONS,
} from '@/data/catalog';

interface InquiryDrawerProps {
  open: boolean;
  preselectedService?: string;
  sessionId: string;
  viewedServices: string[];
  sessionStartMs: number;
  onClose: () => void;
}

interface SubmitSuccess {
  id: string;
  message: string;
  emailSent: boolean;
}

export function InquiryDrawer({
  open,
  preselectedService,
  sessionId,
  viewedServices,
  sessionStartMs,
  onClose,
}: InquiryDrawerProps) {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [budget, setBudget] = useState<string>(BUDGET_OPTIONS[1]);
  const [timeline, setTimeline] = useState<string>(TIMELINE_OPTIONS[1]);
  const [description, setDescription] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SubmitSuccess | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setSelectedServices((prev) =>
        prev.includes(preselectedService) ? prev : [...prev, preselectedService]
      );
    }
  }, [preselectedService]);

  const toggleService = (title: string) => {
    setSelectedServices((prev) =>
      prev.includes(title) ? prev.filter((s) => s !== title) : [...prev, title]
    );
  };

  const resetForm = () => {
    setSuccess(null);
    setError(null);
    setName('');
    setCompany('');
    setEmail('');
    setPhone('');
    setDescription('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim().includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          company: company.trim(),
          email: email.trim(),
          phone: phone.trim(),
          services: selectedServices,
          budget,
          timeline,
          description: description.trim(),
          website: honeypot,
          telemetry: {
            sessionId,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            language: navigator.language,
            viewport: `${window.innerWidth}x${window.innerHeight}`,
            referrer: document.referrer || undefined,
            landingUrl: window.location.href,
            utmSource: urlParams.get('utm_source') || undefined,
            utmMedium: urlParams.get('utm_medium') || undefined,
            utmCampaign: urlParams.get('utm_campaign') || undefined,
            viewedServices,
            timeOnSiteSec: Math.round((Date.now() - sessionStartMs) / 1000),
          },
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        id?: string;
        message?: string;
        emailSent?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || 'Unable to submit inquiry right now. Please try again.');
        return;
      }

      setSuccess({
        id: data.id || 'RMT-LEAD',
        message: data.message || 'Thank you! Your inquiry has been received.',
        emailSent: Boolean(data.emailSent),
      });
    } catch {
      setError('Network error while sending inquiry. You can also call or WhatsApp us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappPrefillUrl = `https://wa.me/91${BUSINESS_INFO.phoneRaw}?text=${encodeURIComponent(
    `Hi Rainbow Media Tech, I just submitted inquiry ${success?.id || ''}.\nName: ${name}\nServices: ${selectedServices.join(', ') || 'General'}\nBudget: ${budget}`
  )}`;

  return (
    <>
      {open && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-[#3A3550]/25 backdrop-blur-[2px] transition-opacity"
        />
      )}

      <aside
        aria-label="Project Inquiry Drawer"
        className={`fixed bottom-0 right-0 top-0 z-40 w-[min(94vw,460px)] overflow-y-auto bg-[#F9E3DF] text-[#3A3550] shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.1,0.85,0.2,1)] ${
          open ? 'translate-x-0' : 'translate-x-[102%]'
        }`}
      >
        <div className="rmt-rainbow-bar sticky top-0 z-10" />
        <div className="p-6 md:p-7">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry drawer"
            className="absolute right-5 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#3A3550]/25 transition hover:bg-[#3A3550] hover:text-[#F7F0E4]"
          >
            <X className="h-4 w-4" />
          </button>

          <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#3A3550]/70">
            Start A Conversation
          </p>
          <h3 className="font-display mt-1 pr-8 text-3xl font-semibold uppercase leading-[1.02]">
            Your Next Big Idea Starts Here.
          </h3>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#3A3550]/75">
            Looking to grow your business, build a digital product or automate workflows? Tell us what you need.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-y border-[#3A3550]/15 py-2.5">
            <a
              href={`mailto:${BUSINESS_INFO.email}`}
              className="font-mono-tech inline-flex items-center gap-1.5 text-[11px] hover:underline"
            >
              <Mail className="h-3.5 w-3.5" />
              {BUSINESS_INFO.email}
            </a>
            <span className="text-[#3A3550]/40">·</span>
            <a
              href={BUSINESS_INFO.phoneHref}
              className="font-mono-tech inline-flex items-center gap-1.5 text-[11px] hover:underline"
            >
              <Phone className="h-3.5 w-3.5" />
              {BUSINESS_INFO.phoneDisplay}
            </a>
          </div>

          {success ? (
            <div className="mt-6 rounded-xl border border-[#3A3550]/20 bg-white/75 p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
                <div>
                  <div className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-emerald-800">
                    Reference · {success.id}
                  </div>
                  <h4 className="font-display mt-1 text-2xl uppercase">
                    Inquiry Logged Successfully
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#3A3550]/80">
                    {success.message}
                  </p>
                  {!success.emailSent && (
                    <p className="mt-2 rounded bg-[#FBE46D]/60 px-2.5 py-1.5 text-xs text-[#3A3550]">
                      Saved to Live Desk. Tap WhatsApp below for an instant reply from Mahesh &amp; team.
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <a
                  href={whatsappPrefillUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono-tech inline-flex items-center justify-center gap-2 rounded-full bg-[#3A3550] px-5 py-3 text-xs uppercase tracking-[0.12em] text-[#F7F0E4] transition hover:bg-[#2a2640]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send Summary on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={resetForm}
                  className="font-mono-tech rounded-full border border-[#3A3550]/35 px-5 py-2.5 text-xs uppercase tracking-[0.12em] hover:bg-[#3A3550]/10"
                >
                  Send Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 grid gap-3" noValidate>
              {/* Anti-bot honeypot field */}
              <div aria-hidden="true" className="pointer-events-none fixed -left-[9999px] opacity-0">
                <label>
                  Website
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="font-mono-tech mb-1 block text-[10.5px] uppercase tracking-[0.1em]">
                    Your Name *
                  </span>
                  <input
                    required
                    type="text"
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full rounded-md border border-[#3A3550]/30 bg-white/70 px-3 py-2 text-sm outline-none focus:border-[#3A3550]"
                  />
                </label>

                <label className="block">
                  <span className="font-mono-tech mb-1 block text-[10.5px] uppercase tracking-[0.1em]">
                    Company / Brand
                  </span>
                  <input
                    type="text"
                    maxLength={120}
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-md border border-[#3A3550]/30 bg-white/70 px-3 py-2 text-sm outline-none focus:border-[#3A3550]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="font-mono-tech mb-1 block text-[10.5px] uppercase tracking-[0.1em]">
                    Email *
                  </span>
                  <input
                    required
                    type="email"
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full rounded-md border border-[#3A3550]/30 bg-white/70 px-3 py-2 text-sm outline-none focus:border-[#3A3550]"
                  />
                </label>

                <label className="block">
                  <span className="font-mono-tech mb-1 block text-[10.5px] uppercase tracking-[0.1em]">
                    Phone / WhatsApp
                  </span>
                  <input
                    type="tel"
                    maxLength={25}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full rounded-md border border-[#3A3550]/30 bg-white/70 px-3 py-2 text-sm outline-none focus:border-[#3A3550]"
                  />
                </label>
              </div>

              <div>
                <span className="font-mono-tech mb-1.5 block text-[10.5px] uppercase tracking-[0.1em]">
                  Required Services (tap to select)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SERVICE_ITEMS.map((svc) => {
                    const active = selectedServices.includes(svc.title);
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => toggleService(svc.title)}
                        className={`font-mono-tech rounded-full px-3 py-1 text-[10.5px] uppercase tracking-[0.06em] transition ${
                          active
                            ? 'bg-[#3A3550] text-[#FBE46D]'
                            : 'border border-[#3A3550]/30 bg-white/60 text-[#3A3550] hover:bg-white'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {svc.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="font-mono-tech mb-1 block text-[10.5px] uppercase tracking-[0.1em]">
                    Estimated Budget
                  </span>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full rounded-md border border-[#3A3550]/30 bg-white/75 px-3 py-2 text-sm outline-none focus:border-[#3A3550]"
                  >
                    {BUDGET_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="font-mono-tech mb-1 block text-[10.5px] uppercase tracking-[0.1em]">
                    Target Timeline
                  </span>
                  <select
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                    className="w-full rounded-md border border-[#3A3550]/30 bg-white/75 px-3 py-2 text-sm outline-none focus:border-[#3A3550]"
                  >
                    {TIMELINE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="font-mono-tech mb-1 block text-[10.5px] uppercase tracking-[0.1em]">
                  Project Brief &amp; Goals
                </span>
                <textarea
                  rows={3}
                  maxLength={4000}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share your goals, website/app idea, or marketing targets..."
                  className="w-full rounded-md border border-[#3A3550]/30 bg-white/70 px-3 py-2 text-sm outline-none focus:border-[#3A3550]"
                />
              </label>

              {error && (
                <div
                  role="alert"
                  className="rounded-md border border-red-400/50 bg-red-50 px-3 py-2 text-xs text-red-800"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="font-display mt-1 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#3A3550] px-6 text-base font-medium uppercase tracking-[0.16em] text-[#F7F0E4] transition hover:bg-[#2a2640] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending Inquiry...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Let&apos;s Grow Together →
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </aside>
    </>
  );
}
