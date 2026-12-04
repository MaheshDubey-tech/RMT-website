'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  Check,
  Menu,
  MessageCircle,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { BUSINESS_INFO, SERVICE_ITEMS, type CatalogItem } from '@/data/catalog';
import { InquiryDrawer } from './InquiryDrawer';

const GROUPS = [
  { name: 'All services', ids: [] },
  { name: 'Web & business systems', ids: ['website-development', 'app-development', 'crm-billing'] },
  { name: 'AI & automation', ids: ['ai-business-automation', 'voice-ai', 'whatsapp-ai', 'booking-systems', 'custom-ai'] },
  { name: 'Social & content', ids: ['social-organic', 'social-paid', 'instagram-reels-video-production', 'instagram-management', 'podcast', 'photography', 'influencer', 'corporate-films'] },
  { name: 'Brand & PR', ids: ['founder-branding', 'awards', 'pr-media'] },
  { name: 'Search & reputation', ids: ['google-ads', 'seo', 'google-business', 'geo', 'orm'] },
  { name: 'Local campaigns', ids: ['outdoor', 'society-promotions', 'corporate-promotions', 'pamphlet', 'rickshaw'] },
] as const;

const INDUSTRIES = [
  'Healthcare',
  'Real estate',
  'Beauty & cosmetics',
  'Transport & home maintenance',
  'Interiors & architecture',
  'Retail & ecommerce',
  'Education',
  'Hospitality',
  'Professional services',
];

function newSessionId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `rmt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function DesignTwoExperience() {
  const [query, setQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<string>('All services');
  const [selectedService, setSelectedService] = useState<CatalogItem | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryVersion, setInquiryVersion] = useState(0);
  const [preselectedService, setPreselectedService] = useState<string | undefined>();
  const [menuOpen, setMenuOpen] = useState(false);
  const [sessionId, setSessionId] = useState('rmt-init');
  const [viewedServices, setViewedServices] = useState<string[]>([]);
  const startedAt = useRef(Date.now());

  useEffect(() => setSessionId(newSessionId()), []);

  useEffect(() => {
    if (!selectedService) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedService(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedService]);

  useEffect(() => {
    if (sessionId === 'rmt-init') return;
    const sendHeartbeat = () => {
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          sessionId,
          currentView: inquiryOpen ? 'inquiry-drawer' : selectedService ? `detail:${selectedService.slug}` : 'design-two-home',
          currentServiceTitle: selectedService?.title,
          viewedServices,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          language: navigator.language,
          viewport: `${window.innerWidth}x${window.innerHeight}`,
          referrer: document.referrer || undefined,
          landingUrl: window.location.href,
          timeOnSiteSec: Math.round((Date.now() - startedAt.current) / 1000),
        }),
      }).catch(() => undefined);
    };
    sendHeartbeat();
    const interval = window.setInterval(sendHeartbeat, 25_000);
    return () => window.clearInterval(interval);
  }, [sessionId, inquiryOpen, selectedService, viewedServices]);

  const filteredServices = useMemo(() => {
    const group = GROUPS.find((item) => item.name === activeGroup);
    const search = query.trim().toLocaleLowerCase();
    return SERVICE_ITEMS.filter((item) => {
      const groupMatch = !group || group.ids.length === 0 || (group.ids as readonly string[]).includes(item.id);
      const searchMatch = !search || [item.title, item.tagline, ...item.paragraphs, ...item.bullets]
        .join(' ')
        .toLocaleLowerCase()
        .includes(search);
      return groupMatch && searchMatch;
    });
  }, [activeGroup, query]);

  const chooseService = (service: CatalogItem) => {
    setSelectedService(service);
    setViewedServices((previous) => previous.includes(service.title)
      ? previous
      : [...previous, service.title].slice(-20));
  };

  const startInquiry = (serviceTitle?: string) => {
    setInquiryVersion((version) => version + 1);
    setPreselectedService(serviceTitle);
    setInquiryOpen(true);
  };

  return (
    <main className="design-two min-h-screen bg-[#F6F3EC] text-[#142541]">
      <header className="design-nav">
        <a href="#top" className="design-brand" aria-label="Rainbow Media Tech home">
          <span className="design-brand-mark">RMT</span>
          <span className="design-brand-name">Rainbow Media Tech<small>Planning · Branding · Marketing · Growth</small></span>
        </a>
        <button className="design-menu-toggle" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <nav className={menuOpen ? 'design-links is-open' : 'design-links'} aria-label="Main navigation">
          <a href="#services" onClick={() => setMenuOpen(false)}>Services</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#industries" onClick={() => setMenuOpen(false)}>Industries</a>
          <button type="button" className="design-nav-cta" onClick={() => { setMenuOpen(false); startInquiry(); }}>Let&apos;s talk <ArrowRight size={15} /></button>
        </nav>
      </header>

      <section id="top" className="design-hero">
        <div className="design-hero-copy">
          <p className="design-eyebrow"><span /> A growth marketing partner for ambitious businesses</p>
          <h1>Build your brand.<br /><em>Grow your business.</em></h1>
          <p className="design-hero-lede">Rainbow Media Tech brings planning, technology, marketing and creative production together to help established businesses build demand and generate a steady flow of qualified leads.</p>
          <div className="design-hero-actions">
            <a className="design-button design-button-gold" href="#services">Explore services <ArrowDownRight size={17} /></a>
            <a className="design-text-link" href={BUSINESS_INFO.phoneHref}><Phone size={15} /> {BUSINESS_INFO.phoneDisplay}</a>
          </div>
          <p className="design-hero-note">A decade of leadership in marketing and business expansion at HUL &amp; P&amp;G.</p>
        </div>

        <div className="design-hero-art" aria-label="Selected Rainbow Media Tech capabilities">
          <div className="design-orbit-label">One partner · 29 capabilities</div>
          <button type="button" className="design-feature-card feature-back" onClick={() => chooseService(SERVICE_ITEMS[5])}>
            <span>AI &amp; automation</span><strong>WhatsApp<br />Solutions</strong><small>Always on. Built around your customers.</small>
          </button>
          <button type="button" className="design-feature-card feature-mid" onClick={() => chooseService(SERVICE_ITEMS[8])}>
            <span>Marketing</span><strong>Social<br />Growth</strong><small>Build an audience that trusts your brand.</small>
          </button>
          <button type="button" className="design-feature-card feature-front" onClick={() => chooseService(SERVICE_ITEMS[0])}>
            <span>Digital foundations</span><strong>Websites<br />that work.</strong><small>Clear, fast and designed to convert.</small>
            <i>RMT / 01</i>
          </button>
          <div className="design-art-rule" />
        </div>

        <div className="design-hero-bottom">
          <span>From business plan to brand building</span>
          <span>Lead generation to measurable growth</span>
          <a href="#about" aria-label="Scroll to about Rainbow Media Tech"><ArrowDownRight size={17} /></a>
        </div>
      </section>

      <section className="design-proof" aria-label="Rainbow Media Tech at a glance">
        <div><strong>10<span>+</span></strong><p>years of marketing<br />&amp; expansion leadership</p></div>
        <div><strong>150<span>+</span></strong><p>clients across<br />diverse industries</p></div>
        <div><strong>25<span>+</span></strong><p>in-house technology<br />&amp; marketing experts</p></div>
        <p className="design-proof-note">Experienced leadership.<br />A team built to deliver.</p>
      </section>

      <section id="services" className="design-services">
        <div className="design-section-head">
          <div>
            <p className="design-kicker">The complete service list</p>
            <h2>Everything you need<br /><em>under one roof.</em></h2>
          </div>
          <p>Browse all {SERVICE_ITEMS.length} services from the brand book. Open any service for its full description and capabilities.</p>
        </div>

        <div className="design-service-tools">
          <div className="design-filters" role="group" aria-label="Filter services by category">
            {GROUPS.map((group) => (
              <button key={group.name} type="button" className={activeGroup === group.name ? 'active' : ''} onClick={() => setActiveGroup(group.name)}>
                {group.name}
              </button>
            ))}
          </div>
          <label className="design-search">
            <Search size={16} />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search services" aria-label="Search services" />
            {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={15} /></button>}
          </label>
        </div>

        <div className="design-results-meta" aria-live="polite">{filteredServices.length} services</div>
        <div className="design-service-grid">
          {filteredServices.map((service) => (
            <button key={service.id} type="button" className="design-service-card" onClick={() => chooseService(service)}>
              <span className="design-service-number">{service.num}<ArrowUpRightIcon /></span>
              <span className="design-service-title">{service.title}</span>
              <span className="design-service-tagline">{service.tagline}</span>
              <span className="design-service-action">View details <ArrowRight size={14} /></span>
            </button>
          ))}
          {filteredServices.length === 0 && <p className="design-empty">No services match “{query}”. Try another search.</p>}
        </div>
      </section>

      <section id="about" className="design-about">
        <div className="design-about-label"><span>01</span><span>Who we are</span></div>
        <div className="design-about-copy">
          <p className="design-kicker">A complete marketing partner</p>
          <h2>We help good businesses<br />become <em>the obvious choice.</em></h2>
          <p>We help established businesses plan their next stage, build a stronger brand, create demand and keep a steady flow of good leads coming in. Strategy, technology and creative work come together under one roof.</p>
          <div className="design-about-pillars">
            <span>Business planning</span><span>Brand building</span><span>Lead generation</span><span>Measurable growth</span>
          </div>
        </div>
        <div className="design-founder-card">
          <span className="design-founder-index">Leadership &amp; team</span>
          <h3>A decade of experience.<br />A team ready to build.</h3>
          <p>Led by a founder with 10+ years in marketing and business expansion at HUL and P&amp;G, supported by an in-house team of 25+ technology and marketing experts.</p>
          <a href="#contact">Talk with our team <ArrowRight size={15} /></a>
        </div>
      </section>

      <section id="industries" className="design-industries">
        <div className="design-industries-intro">
          <p className="design-kicker">Experience across sectors</p>
          <h2>Different businesses.<br /><em>One thoughtful approach.</em></h2>
          <p>Our founder has worked with businesses across these sectors and many more.</p>
        </div>
        <ul>{INDUSTRIES.map((industry, index) => <li key={industry}><span>{String(index + 1).padStart(2, '0')}</span>{industry}</li>)}</ul>
      </section>

      <section id="contact" className="design-contact">
        <div>
          <p className="design-kicker">A practical next step</p>
          <h2>Let&apos;s plan<br /><em>what comes next.</em></h2>
          <p>Tell us where you want to take your business. We&apos;ll help shape the right mix of services for your goals.</p>
        </div>
        <div className="design-contact-actions">
          <button type="button" className="design-button design-button-gold" onClick={() => startInquiry()}>Start a conversation <ArrowRight size={16} /></button>
          <a href={BUSINESS_INFO.whatsappHref} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> WhatsApp</a>
          <a href={`mailto:${BUSINESS_INFO.email}`}><span className="design-contact-label">Email</span>{BUSINESS_INFO.email}</a>
          <a href={BUSINESS_INFO.phoneHref}><span className="design-contact-label">Call</span>{BUSINESS_INFO.phoneDisplay}</a>
        </div>
      </section>

      <footer className="design-footer">
        <a href="#top" className="design-brand">
          <span className="design-brand-mark">RMT</span>
          <span className="design-brand-name">Rainbow Media Tech<small>Planning · Branding · Marketing · Growth</small></span>
        </a>
        <span>Vasai, Maharashtra · Serving clients worldwide</span>
        <span>© {new Date().getFullYear()} Rainbow Media Tech</span>
      </footer>

      {selectedService && (
        <div className="design-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedService(null); }}>
          <section className="design-dialog" role="dialog" aria-modal="true" aria-labelledby="service-dialog-title">
            <button type="button" className="design-dialog-close" onClick={() => setSelectedService(null)} aria-label="Close service details"><X size={19} /></button>
            <p className="design-kicker">Service {selectedService.num} / {SERVICE_ITEMS.length}</p>
            <h2 id="service-dialog-title">{selectedService.title}</h2>
            <p className="design-dialog-tagline">{selectedService.tagline}</p>
            <div className="design-dialog-copy">{selectedService.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
            <ul>{selectedService.bullets.map((bullet) => <li key={bullet}><Check size={16} />{bullet}</li>)}</ul>
            <button type="button" className="design-button design-button-navy" onClick={() => { setSelectedService(null); startInquiry(selectedService.title); }}>Discuss this service <ArrowRight size={16} /></button>
          </section>
        </div>
      )}

      <InquiryDrawer
        key={inquiryVersion}
        open={inquiryOpen}
        preselectedService={preselectedService}
        sessionId={sessionId}
        viewedServices={viewedServices}
        sessionStartMs={startedAt.current}
        onClose={() => setInquiryOpen(false)}
      />
    </main>
  );
}

function ArrowUpRightIcon() {
  return <ArrowDownRight className="design-arrow-up-right" size={16} />;
}
