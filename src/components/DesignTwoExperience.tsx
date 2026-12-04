'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Menu, Search, X } from 'lucide-react';
import { BUSINESS_INFO, CATALOG, SERVICE_ITEMS, type CatalogItem } from '@/data/catalog';
import { InquiryDrawer } from './InquiryDrawer';
import './ReferenceExperience.css';

type BookItem = CatalogItem & { isService: boolean; cover: string; ink: string };

const PALETTES: [string, string][] = [
  ['#0b1f4a', '#fff'], ['#f5b800', '#0b1f4a'], ['#efe6d4', '#0b1f4a'],
  ['#102a5c', '#fff'], ['#1d1d2b', '#fff'], ['#f7f1e3', '#0b1f4a'],
];

const BOOKS: BookItem[] = CATALOG.map((item, index) => {
  const [cover, ink] = PALETTES[item.accentPaletteIndex % PALETTES.length];
  return { ...item, num: item.category === 'service' ? item.num : `C${index - SERVICE_ITEMS.length + 1}`, isService: item.category === 'service', cover, ink };
});
const COMPANY_INFO = BOOKS.filter((item) => !item.isService);
const CATEGORIES = ['All', 'Build', 'AI', 'Social', 'Brand & PR', 'Search', 'Local', 'Company'];

function categoryFor(id: string) {
  if (['website-development', 'app-development', 'crm-billing'].includes(id)) return 'Build';
  if (['ai-business-automation', 'voice-ai', 'whatsapp-ai', 'booking-systems', 'custom-ai'].includes(id)) return 'AI';
  if (['social-organic', 'social-paid', 'instagram-reels-video-production', 'instagram-management', 'podcast', 'photography', 'influencer', 'corporate-films'].includes(id)) return 'Social';
  if (['founder-branding', 'awards', 'pr-media'].includes(id)) return 'Brand & PR';
  if (['google-ads', 'seo', 'google-business', 'geo', 'orm'].includes(id)) return 'Search';
  return 'Local';
}

function createSessionId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `rmt-${Date.now()}`;
}

export function DesignTwoExperience() {
  const [page, setPage] = useState<'home' | 'services'>('home');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState<BookItem | null>(null);
  const [grid, setGrid] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerVersion, setDrawerVersion] = useState(0);
  const [preselected, setPreselected] = useState<string>();
  const [sessionId, setSessionId] = useState('rmt-init');
  const [viewed, setViewed] = useState<string[]>([]);
  const homeRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const startTime = useRef(Date.now());
  const touchStartY = useRef<number | null>(null);
  const bookMotion = useRef(new Map<string, { x: number; y: number; z: number; scale: number; tilt: number; opacity: number }>());

  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    return BOOKS.filter((item) => {
      const categoryMatch = category === 'All' || (category === 'Company' ? !item.isService : item.isService && categoryFor(item.id) === category);
      const searchMatch = !search || [item.title, item.tagline, ...item.paragraphs, ...item.bullets].join(' ').toLocaleLowerCase().includes(search);
      return categoryMatch && searchMatch;
    });
  }, [category, query]);

  useEffect(() => setSessionId(createSessionId()), []);

  useEffect(() => {
    const fit = () => {
      const canvas = homeRef.current?.querySelector<HTMLElement>('.ref-canvas');
      if (!canvas) return;
      const k = Math.min(window.innerWidth / 1172, window.innerHeight / 560);
      canvas.style.setProperty('--k', String(k));
      canvas.style.setProperty('--fill', `${Math.max(0, window.innerHeight / k - 657)}px`);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;
    const cards = Array.from(ring.children) as HTMLElement[];
    let frame = 0;
    const animationStartedAt = performance.now();
    const step = 360 / cards.length;
    const place = (now: number) => {
      const mobile = window.innerWidth < 760;
      const radius = mobile ? Math.min(window.innerWidth * 0.82, 340) : 891;
      const cutoff = mobile ? 68 : 43;
      const phase = (now - animationStartedAt) * 0.0035;
      cards.forEach((card, index) => {
        const angle = (((index * step + phase) % 360) + 540) % 360 - 180;
        if (Math.abs(angle) > cutoff) { card.style.visibility = 'hidden'; return; }
        const radians = (angle * Math.PI) / 180;
        const cosine = Math.cos(radians);
        card.style.visibility = 'visible';
        card.style.transform = `translate3d(${radius * Math.sin(radians)}px,0,${radius * (1 - cosine)}px) rotateY(${-angle}deg)`;
        card.style.filter = `brightness(${0.84 + 0.5 * (1 / cosine - 1)})`;
      });
      frame = requestAnimationFrame(place);
    };
    frame = requestAnimationFrame(place);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (sessionId === 'rmt-init') return;
    const send = () => fetch('/api/track', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
      body: JSON.stringify({ sessionId, currentView: selected ? `detail:${selected.slug}` : page, currentServiceTitle: selected?.title, viewedServices: viewed, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, language: navigator.language, viewport: `${innerWidth}x${innerHeight}`, referrer: document.referrer || undefined, landingUrl: location.href, timeOnSiteSec: Math.round((Date.now() - startTime.current) / 1000) }),
    }).catch(() => undefined);
    send();
    const interval = window.setInterval(send, 25_000);
    return () => window.clearInterval(interval);
  }, [sessionId, selected, page, viewed]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setSelected(null); setDrawerOpen(false); }
      if (event.key === '/' && page === 'services' && document.activeElement?.tagName !== 'INPUT') { event.preventDefault(); document.getElementById('ref-search')?.focus(); }
      if (selected && event.key === 'ArrowRight') moveBook(1);
      if (selected && event.key === 'ArrowLeft') moveBook(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (page !== 'services' || !stageRef.current) return;
    const stage = stageRef.current;
    const nodes = Array.from(stage.querySelectorAll<HTMLElement>('.ref-book'));
    let frame = 0;
    const orbitWindow = 0.20;
    let previousFrame = performance.now();
    const orbit = () => {
      const now = performance.now();
      const easing = 1 - Math.exp(-14 * Math.min((now - previousFrame) / 1000, 0.05));
      previousFrame = now;
      const width = window.innerWidth, height = window.innerHeight;
      const mobile = width < 760;
      stage.style.setProperty('--book-w', `${mobile ? Math.min(width * 0.30, 140) : Math.max(130, Math.min(width * 0.128, 230))}px`);
      const bw = parseFloat(getComputedStyle(stage).getPropertyValue('--book-w')) || 180;
      const bh = bw * 1.327;
      const rx = (mobile ? 0.47 : 0.42) * width;
      const ry = (mobile ? 0.32 : 0.40) * height;
      const cx = width / 2, cy = height * (mobile ? 0.53 : 0.53);
      const speed = ((now - startTime.current) / 1000) * 0.004;
      const nodesByElement = new Map(nodes.map((node) => [node.dataset.itemId || '', node]));
      const shown = filtered.map((book) => ({ book, node: nodesByElement.get(book.id) })).filter((entry): entry is { book: BookItem; node: HTMLElement } => Boolean(entry.node));
      shown.forEach(({ book, node }) => {
        const isSelected = selected?.id === book.id;
        const catalogIndex = BOOKS.findIndex((item) => item.id === book.id);
        let x: number, y: number, scale: number, opacity = 1;
        if (grid) {
          x = width / 2;
          y = height / 2;
          scale = 1;
        } else {
          const itemPhase = ((catalogIndex / BOOKS.length) + speed) % 1;
          const visible = itemPhase <= orbitWindow;
          const angle = (Math.PI / 4) + (Math.PI * 1.5) * Math.min(1, itemPhase / orbitWindow);
          const cosine = Math.cos(angle), sine = Math.sin(angle);
          x = cx + rx * cosine;
          y = cy + ry * sine;
          const depth = (sine + 1) / 2;
          scale = (mobile ? 0.58 : 0.62) + depth * (mobile ? 0.14 : 0.16);
          if (!visible) opacity = 0;
        }
        const itemPhase = ((catalogIndex / BOOKS.length) + speed) % 1;
        const angle = grid ? (catalogIndex / BOOKS.length) * Math.PI * 2 : (Math.PI / 4) + (Math.PI * 1.5) * Math.min(1, itemPhase / orbitWindow);
        const sine = Math.sin(angle);
        const depth = (sine + 1) / 2;
        const panelActive = Boolean(selected);
        if (selected && !isSelected) { scale = 0.35; opacity = Math.min(opacity, 0.2); }
        if (isSelected) { scale = mobile ? 1.1 : 1.32; opacity = 1; }
        const targetX = isSelected ? width * (mobile ? 0.5 : 0.39) : x;
        const targetY = isSelected ? height * (mobile ? 0.20 : 0.5) : y;
        const bookLeft = isSelected ? targetX - bw : targetX - bw / 2;
        const targetTilt = isSelected ? 0 : Math.cos(angle) * 9;
        const targetDepth = Math.round(depth * 150);
        const pose = bookMotion.current.get(book.id) ?? { x: bookLeft, y: targetY - bh / 2, z: targetDepth, scale, tilt: targetTilt, opacity };
        pose.x += (bookLeft - pose.x) * easing;
        pose.y += (targetY - bh / 2 - pose.y) * easing;
        pose.z += (targetDepth - pose.z) * easing;
        pose.scale += (scale - pose.scale) * easing;
        pose.tilt += (targetTilt - pose.tilt) * easing;
        pose.opacity += (opacity - pose.opacity) * easing;
        bookMotion.current.set(book.id, pose);
        node.style.transform = `translate3d(${pose.x}px,${pose.y}px,${pose.z}px) rotateZ(${pose.tilt}deg) rotateY(${isSelected ? 0 : Math.sin(angle) * -13}deg) scale(${pose.scale})`;
        node.style.opacity = String(pose.opacity);
        node.style.zIndex = String(Math.round(depth * 100) + (isSelected ? 500 : 0));
        node.style.pointerEvents = panelActive && !isSelected || opacity < 0.5 ? 'none' : 'auto';
      });
      frame = requestAnimationFrame(orbit);
    };
    frame = requestAnimationFrame(orbit);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [page, filtered, selected, grid]);

  function moveBook(direction: number) {
    if (!selected) return;
    const index = filtered.findIndex((item) => item.id === selected.id);
    const next = filtered[(index + direction + filtered.length) % filtered.length];
    if (next) selectBook(next);
  }

  function selectBook(book: BookItem) {
    setGrid(false);
    setSelected(book);
    if (book.isService) setViewed((current) => current.includes(book.title) ? current : [...current, book.title].slice(-20));
  }

  function startInquiry(service?: string) {
    setSelected(null);
    setPreselected(service);
    setDrawerVersion((version) => version + 1);
    setDrawerOpen(true);
  }

  function openServices(book?: BookItem) { setPage('services'); setGrid(false); setNavOpen(false); setSelected(book || null); location.hash = 'services'; if (book?.isService) setViewed((current) => current.includes(book.title) ? current : [...current, book.title].slice(-20)); }
  function openCompanyPage(id: string) { const book = COMPANY_INFO.find((item) => item.id === id); if (book) openServices(book); }
  function goHome() { setPage('home'); setSelected(null); location.hash = 'home'; }

  return (
    <>
    <main className="reference-site" data-view={page}>
      <section className="ref-home" id="home" ref={homeRef} aria-label="Rainbow Media Tech home" onWheel={(event) => { if (event.deltaY > 10) openServices(); }} onTouchStart={(event) => { touchStartY.current = event.touches[0]?.clientY ?? null; }} onTouchEnd={(event) => { const start = touchStartY.current; const end = event.changedTouches[0]?.clientY; if (start !== null && end !== undefined && start - end > 40) openServices(); touchStartY.current = null; }}>
        <i className="ref-stars ref-stars-a" aria-hidden="true" /><i className="ref-stars ref-stars-b" aria-hidden="true" />
        <div className="ref-canvas">
          <div className="ref-background" />
          <div className="ref-home-ring" ref={ringRef} aria-label="Featured capabilities">
            {SERVICE_ITEMS.map((service) => {
              const [cover, ink] = PALETTES[service.accentPaletteIndex % PALETTES.length];
              return <button key={service.id} type="button" className="ref-ring-card" style={{ background: cover, color: ink }} onClick={() => openServices(BOOKS.find((item) => item.id === service.id))} aria-label={`Explore ${service.title}`}>
                <small>{service.num} · {categoryFor(service.id)}</small><b>{service.title}</b><i>{service.tagline}</i>{service.bullets.slice(0, 3).map((bullet) => <u key={bullet}>◆ {bullet}</u>)}<span className="ref-card-edge" />
              </button>;
            })}
          </div>

          <aside className="ref-side ref-side-left"><h2>Who we are</h2><p>We&apos;re a full-service marketing partner for established businesses. We help you plan, build the brand, create demand and keep a steady flow of good leads coming in.</p><p>Business plan · Brand building · Lead generation · Measurable growth</p></aside>
          <aside className="ref-side ref-side-right"><h2>Who we&apos;ve worked with</h2><p>Healthcare, real estate, beauty and cosmetics, transport and home maintenance, interiors and architecture, and more.</p><p>Led by a founder with 10+ years in marketing and expansion at HUL and P&amp;G.</p></aside>

          <div className="ref-browser" aria-label="Company overview">
            <div className="ref-browser-bar"><span className="ref-browser-dots"><i /><i /><i /></span><span>rainbowmediatech.com — Who We Are</span></div>
            <div className="ref-browser-page">
              <div className="ref-proof"><div><b>10+ Years</b>Led marketing &amp; expansion at HUL &amp; P&amp;G</div><div><b>150+ Clients</b>From diverse industries</div><div><b>25+ Team</b>Experts in technology &amp; marketing</div></div>
              <div className="ref-browser-contact"><a href={`mailto:${BUSINESS_INFO.email}`}>{BUSINESS_INFO.email}</a><a href={BUSINESS_INFO.phoneHref}>{BUSINESS_INFO.phoneDisplay}</a></div>
              <button className="ref-metal-button ref-browser-cta" type="button" onClick={() => startInquiry()}><span>Start an enquiry</span></button>
            </div>
          </div>

          <div className="ref-stack">
            <nav className="ref-nav" aria-label="Main navigation">
              <a className="ref-wordmark" href="#home" onClick={(event) => { event.preventDefault(); goHome(); }}><b>RMT</b><span>Rainbow<br />Media Tech</span></a>
              <div className={`ref-nav-links${navOpen ? ' is-open' : ''}`}>
                <button onClick={() => openCompanyPage('about-us')}>Who we are</button>
                <button onClick={() => openCompanyPage('about-us')}>About us</button>
                <button onClick={() => openCompanyPage('mission-vision')}>Mission</button>
                <button onClick={() => openCompanyPage('our-process')}>Our process</button>
                <button onClick={() => openCompanyPage('industries')}>Industries</button>
              </div>
              <button className="ref-mobile-menu-toggle" type="button" onClick={() => setNavOpen((open) => !open)} aria-label={navOpen ? 'Close menu' : 'Open menu'}>{navOpen ? <X size={17} /> : <Menu size={17} />}</button>
              <button className="ref-metal-button ref-nav-button" type="button" onClick={() => openServices()}><span>Our services</span></button>
            </nav>
            <div className="ref-badge"><i>RMT</i><b>Marketing, tech and media under one roof</b></div>
            <h1 className="ref-title ref-title-one">Your complete</h1><h1 className="ref-title ref-title-two"><em>marketing partner</em></h1>
            <p className="ref-sub ref-sub-one"><b>From branding to lead generation.</b></p><p className="ref-sub ref-sub-two">Websites, apps, AI, social media and on-ground campaigns, all from one team.</p>
            <button className="ref-metal-button ref-hero-button" type="button" onClick={() => openServices()}><span>Explore services</span></button>
          </div>
        </div>
        <a className="ref-whatsapp" href={BUSINESS_INFO.whatsappHref} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11 19.9L3 29l6.3-2A13 13 0 1 0 16 3Zm0 2.3a10.7 10.7 0 1 1-6.1 19.3l-.4-.2-3.6 1.1 1.2-3.5-.3-.4A10.7 10.7 0 0 1 16 5.3Zm-4 5.5c-.3 0-.7.1-1 .5-.4.4-1.3 1.2-1.3 3s1.3 3.5 1.5 3.7c.2.3 2.6 4.1 6.4 5.6 3.1 1.2 3.7 1 4.4.9.7-.1 2.2-.9 2.5-1.8.3-.9.3-1.6.2-1.8-.1-.2-.3-.3-.7-.5l-2.3-1.1c-.3-.1-.6-.2-.8.2l-1 1.2c-.2.2-.4.3-.7.1-.4-.2-1.5-.5-2.8-1.7-1-.9-1.7-2-1.9-2.4-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.4-.6.1-.3.1-.5 0-.7l-1-2.4c-.3-.6-.5-.5-.7-.5Z" /></svg></a>
      </section>

      <section className={`ref-services${grid ? ' is-grid' : ''}`} id="services" aria-label="All services" onWheel={(event) => {
        if (event.deltaY > 10 && (selected || !grid)) {
          event.preventDefault();
          setSelected(null);
          setGrid(true);
          requestAnimationFrame(() => stageRef.current?.scrollTo({ top: 0 }));
        } else if (event.deltaY < -10 && grid && stageRef.current?.scrollTop === 0) {
          event.preventDefault();
          setGrid(false);
        }
      }} onTouchStart={(event) => { touchStartY.current = event.touches[0]?.clientY ?? null; }} onTouchEnd={(event) => {
        const start = touchStartY.current, end = event.changedTouches[0]?.clientY;
        if (start !== null && end !== undefined && start - end > 48 && (selected || !grid)) { setSelected(null); setGrid(true); }
        else if (start !== null && end !== undefined && end - start > 48 && grid && stageRef.current?.scrollTop === 0) setGrid(false);
        touchStartY.current = null;
      }}>
        <div className="ref-service-stage" ref={stageRef}>
          {filtered.map((item) => <button key={item.id} className={`ref-book${selected?.id === item.id ? ' is-selected' : ''}`} data-item-id={item.id} type="button" onClick={() => selectBook(item)} aria-label={`Open ${item.title}`}>
            <span className="ref-book-shadow" /><span className="ref-book-back" style={{ background: item.cover }} /><span className="ref-book-spine" style={{ background: `linear-gradient(90deg,${item.cover},rgba(255,255,255,.25),${item.cover})` }} /><span className="ref-book-edge" /><span className="ref-book-top" /><span className="ref-book-bottom" />
            <span className="ref-book-pages"><small>{item.isService ? categoryFor(item.id).toUpperCase() : 'COMPANY INFORMATION'} · {item.num}</small><b>{item.title}</b><span>{item.paragraphs[0]}</span><ul>{item.bullets.slice(0, 4).map((bullet) => <li key={bullet}>{bullet}</li>)}</ul></span>
            <span className="ref-book-cover" style={{ background: item.cover, color: item.ink }}><small>RMT · {item.isService ? categoryFor(item.id).toUpperCase() : 'ABOUT'}</small><b>{item.title}</b><em>{item.tagline}</em><span className="ref-book-inside-cover" aria-hidden="true"><small>RMT · {item.isService ? categoryFor(item.id).toUpperCase() : 'ABOUT'}</small><b>{item.title}</b><em>{item.tagline}</em></span><i className="ref-book-shine" /></span>
          </button>)}
        </div>
        <div className="ref-service-top">
          <span className="ref-pill ref-client-count">150+ clients · 25+ experts</span>
          <button className="ref-service-wordmark" onClick={goHome} type="button"><em>Rainbow</em><br />Media Tech</button>
          <div className="ref-top-actions"><label className="ref-pill ref-search"><Search size={14} /><input id="ref-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search services" aria-label="Search services" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={14} /></button>}</label><button className="ref-pill" type="button" onClick={goHome}>← Home</button></div>
        </div>
        <div className={`ref-center-copy${grid ? ' is-grid' : ''}${selected ? ' is-focused' : ''}`}>
          <h2>One Partner for<br />Every Growing <em>Business.</em></h2>
          <p>Planning · Branding · Marketing · Growth — from branding to lead generation.</p>
          <button className="ref-cta" type="button" onClick={() => setGrid((current) => !current)}>{grid ? 'Back to Orbit' : 'View Services'}</button>
          <div className="ref-chips" role="group" aria-label="Filter service books">
            {CATEGORIES.map((item) => <button key={item} type="button" className={category === item ? 'is-active' : ''} onClick={() => setCategory(item)}>{item === 'All' ? `${item} ${SERVICE_ITEMS.length}` : `${item} ${item === 'Company' ? COMPANY_INFO.length : SERVICE_ITEMS.filter((service) => categoryFor(service.id) === item).length}`}</button>)}
          </div>
          <span className="ref-result-count" aria-live="polite">{filtered.length} {category === 'All' ? 'books' : category === 'Company' ? 'company pages' : 'services'}</span>
        </div>
        {selected && <aside className="ref-detail-panel" aria-live="polite">
          <small>{selected.isService ? `${categoryFor(selected.id)} · Service ${selected.num}` : `Rainbow Media Tech · ${selected.num}`}</small>
          <h2>{selected.title}</h2><p>{selected.tagline}</p>
          {selected.paragraphs.map((paragraph) => <p className="ref-detail-description" key={paragraph}>{paragraph}</p>)}
          {selected.bullets.length > 0 && <ul>{selected.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
          <div className="ref-detail-actions"><button className="ref-cta" type="button" onClick={() => startInquiry(selected.isService ? selected.title : undefined)}>Let&apos;s discuss <ArrowRight size={14} /></button><button className="ref-outline-cta" type="button" onClick={() => setSelected(null)}>All services</button></div>
        </aside>}
        {selected && <><button className="ref-close" type="button" onClick={() => setSelected(null)} aria-label="Close details"><X size={16} /></button><button className="ref-prev" type="button" onClick={() => moveBook(-1)} aria-label="Previous service">←</button><button className="ref-next" type="button" onClick={() => moveBook(1)} aria-label="Next service">→</button></>}
        <p className="ref-hint">Books flow around the gallery · Scroll for all services · Click to open</p>
        <div className="ref-mode-switch"><button type="button" className={!grid ? 'is-active' : ''} onClick={() => setGrid(false)}>Orbit</button><button type="button" className={grid ? 'is-active' : ''} onClick={() => setGrid(true)}>Grid</button></div>
      </section>
    </main>
    <InquiryDrawer key={drawerVersion} open={drawerOpen} preselectedService={preselected} sessionId={sessionId} viewedServices={viewed} sessionStartMs={startTime.current} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
