'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  LayoutGrid,
  Mail,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { BUSINESS_INFO, CATALOG, SERVICE_ITEMS } from '@/data/catalog';
import { generateAllThumbnails } from '@/lib/card-canvas';
import { CatalogListOverlay } from './CatalogListOverlay';
import { InquiryDrawer } from './InquiryDrawer';
import { ServiceDetailOverlay } from './ServiceDetailOverlay';
import {
  ThreeGalleryScene,
  type SceneMode,
  type ThreeGalleryHandle,
} from './ThreeGalleryScene';

function createSessionId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `rmt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function RainbowExperience() {
  const sceneRef = useRef<ThreeGalleryHandle | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const sessionStartRef = useRef<number>(Date.now());

  const [sessionId, setSessionId] = useState<string>('rmt-init');
  const [sceneMode, setSceneMode] = useState<SceneMode>('start');
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [detailIndex, setDetailIndex] = useState<number | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState<string | undefined>(undefined);
  const [webglFailed, setWebglFailed] = useState(false);
  const [viewedServices, setViewedServices] = useState<string[]>([]);

  const [{ galleryThumbs, detailCards }, setThumbs] = useState<{
    galleryThumbs: string[];
    detailCards: string[];
  }>({ galleryThumbs: [], detailCards: [] });

  useEffect(() => {
    const stored = window.sessionStorage.getItem('rmt_sid');
    if (stored) {
      setSessionId(stored);
    } else {
      const fresh = createSessionId();
      window.sessionStorage.setItem('rmt_sid', fresh);
      setSessionId(fresh);
    }

    // Generate crisp high-DPI card thumbnails after fonts settle
    let cancelled = false;
    Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 1800)),
    ]).then(() => {
      if (!cancelled) {
        setThumbs(generateAllThumbnails());
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const recordViewed = useCallback((idx: number) => {
    const item = CATALOG[idx];
    if (!item) return;
    setViewedServices((prev) =>
      prev.includes(item.title) ? prev : [...prev, item.title].slice(-20)
    );
  }, []);

  const currentViewLabel = useMemo(() => {
    if (drawerOpen) return 'inquiry-drawer';
    if (detailIndex !== null) return `detail:${CATALOG[detailIndex]?.slug || detailIndex}`;
    if (listOpen) return 'directory-list';
    if (sceneMode === 'focus' && focusedIndex !== null) {
      return `3d-focus:${CATALOG[focusedIndex]?.slug || focusedIndex}`;
    }
    if (sceneMode === 'walk') return '3d-gallery';
    return 'hero-drum';
  }, [drawerOpen, detailIndex, listOpen, sceneMode, focusedIndex]);

  const activeServiceTitle = useMemo(() => {
    if (detailIndex !== null) return CATALOG[detailIndex]?.title;
    if (focusedIndex !== null) return CATALOG[focusedIndex]?.title;
    return undefined;
  }, [detailIndex, focusedIndex]);

  // Real-time visitor presence & telemetry heartbeat
  useEffect(() => {
    if (sessionId === 'rmt-init') return;

    const sendHeartbeat = () => {
      const urlParams = new URLSearchParams(window.location.search);
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          sessionId,
          currentView: currentViewLabel,
          currentServiceTitle: activeServiceTitle,
          viewedServices,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          language: navigator.language,
          viewport: `${window.innerWidth}x${window.innerHeight}`,
          referrer: document.referrer || undefined,
          landingUrl: window.location.href,
          utmSource: urlParams.get('utm_source') || undefined,
          timeOnSiteSec: Math.round((Date.now() - sessionStartRef.current) / 1000),
        }),
      }).catch(() => {
        // Non-blocking telemetry
      });
    };

    sendHeartbeat();
    const interval = window.setInterval(sendHeartbeat, 25_000);
    return () => window.clearInterval(interval);
  }, [sessionId, currentViewLabel, activeServiceTitle, viewedServices]);

  // Escape closes overlays before 3D focus
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (drawerOpen) setDrawerOpen(false);
      else if (detailIndex !== null) setDetailIndex(null);
      else if (listOpen) setListOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, detailIndex, listOpen]);

  const overlayActive = detailIndex !== null || listOpen || drawerOpen;
  const navSolid = detailIndex !== null || listOpen;

  const handleOpenCard = useCallback(
    (idx: number) => {
      recordViewed(idx);
      setDetailIndex(idx);
    },
    [recordViewed]
  );

  const handleFocusChange = useCallback(
    (idx: number | null) => {
      setFocusedIndex(idx);
      if (idx !== null) recordViewed(idx);
    },
    [recordViewed]
  );

  const handleDrumProgress = useCallback((pct: number) => {
    if (progressBarRef.current) {
      progressBarRef.current.style.top = `${pct * 78}%`;
    }
  }, []);

  const openInquiry = (serviceTitle?: string) => {
    setPreselectedService(serviceTitle);
    setDrawerOpen(true);
  };

  const goHome = () => {
    setDrawerOpen(false);
    setDetailIndex(null);
    setListOpen(false);
    sceneRef.current?.goHome();
  };

  const goGallery = () => {
    setDrawerOpen(false);
    setDetailIndex(null);
    setListOpen(false);
    if (webglFailed) {
      setListOpen(true);
      return;
    }
    if (sceneMode === 'start') {
      sceneRef.current?.enterGallery();
    } else {
      sceneRef.current?.backToWalk();
    }
  };

  const focusedItem = focusedIndex !== null ? CATALOG[focusedIndex] : null;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#F8F7F3] text-[#09234A]">
      {!webglFailed ? (
        <ThreeGalleryScene
          ref={sceneRef}
          overlayActive={overlayActive}
          onModeChange={setSceneMode}
          onOpenCard={handleOpenCard}
          onFocusChange={handleFocusChange}
          onDrumProgress={handleDrumProgress}
          onWebGLError={() => {
            setWebglFailed(true);
            setListOpen(true);
          }}
        />
      ) : (
        <div className="fixed inset-0 bg-[#F8F7F3]" />
      )}

      {/* Top Navigation */}
      <header
        className={`fixed left-0 right-0 top-0 z-30 flex h-14 items-center border-b border-[#F3C64E]/70 bg-[#09234A] px-4 text-[#F8F7F3] shadow-sm transition-colors duration-300 md:h-[58px] md:px-7 ${
          navSolid ? 'bg-[#09234A]/95 shadow-[0_1px_0_rgba(243,198,78,0.4)] backdrop-blur-sm' : ''
        }`}
      >
        <button
          type="button"
          onClick={goHome}
          className="font-editorial mr-5 text-left text-[17px] font-medium tracking-tight md:mr-9 md:text-[20px]"
        >
          {BUSINESS_INFO.name}
        </button>

        <nav className="hidden items-center gap-6 text-[14px] md:flex" aria-label="Primary">
          <button
            type="button"
            onClick={goHome}
            className="opacity-85 transition hover:opacity-100"
          >
            Home
          </button>
          <button
            type="button"
            onClick={goGallery}
            className="opacity-85 transition hover:opacity-100"
          >
            3D Gallery
          </button>
          <button
            type="button"
            onClick={() => {
              setDetailIndex(null);
              setListOpen(true);
            }}
            className="opacity-85 transition hover:opacity-100"
          >
            All Services
          </button>
          <button
            type="button"
            onClick={() => openInquiry()}
            className="opacity-85 transition hover:opacity-100"
          >
            Contact
          </button>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDetailIndex(null);
              setListOpen((v) => !v);
            }}
            aria-label="Open directory list"
            className="font-mono-tech inline-flex items-center gap-1.5 rounded-full border border-[#F3C64E]/70 px-3 py-1.5 text-[10.5px] uppercase tracking-[0.08em] md:hidden"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Services
          </button>

          <button
            type="button"
            onClick={() => openInquiry()}
            className="font-mono-tech rounded-full border border-[#F3C64E] bg-[#F3C64E] px-3.5 py-1.5 text-[10.5px] uppercase tracking-[0.1em] text-[#09234A] transition hover:bg-[#E8B932] md:px-4"
          >
            Let&apos;s Work Together
          </button>
        </div>
      </header>

      {/* Hero / Start View */}
      {sceneMode === 'start' && !overlayActive && (
        <>
          <section className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-center px-5 pt-14 md:px-11">
            <div className="pointer-events-auto max-w-[min(88vw,780px)] md:max-w-[min(58vw,780px)]">
              <div
                className="font-mono-tech rmt-rise text-[11px] uppercase tracking-[0.14em]"
                style={{ animationDelay: '0.15s' }}
              >
                {BUSINESS_INFO.name} — {BUSINESS_INFO.tagline}
              </div>

              <h1
                className="font-display rmt-rise my-3 text-[clamp(40px,5.8vw,84px)] font-semibold uppercase leading-[0.95] tracking-[0.005em]"
                style={{ animationDelay: '0.25s' }}
              >
                Your Complete Marketing Partner.
              </h1>

              <p
                className="font-editorial rmt-rise mb-4 inline-block text-[clamp(19px,1.9vw,27px)] italic rmt-tag-highlight"
                style={{ animationDelay: '0.35s' }}
              >
                From Branding to Lead Generation
              </p>

              <p
                className="rmt-rise mb-6 max-w-[560px] text-[15px] leading-[1.6] text-[#09234A]/75 md:text-[17px]"
                style={{ animationDelay: '0.45s' }}
              >
                We help ambitious businesses build stronger brands, reach more customers and generate a consistent pipeline of quality leads. Strategy, technology and marketing work together to create measurable growth.
              </p>

              <div
                className="rmt-rise flex flex-wrap items-center gap-4"
                style={{ animationDelay: '0.55s' }}
              >
                <button
                  type="button"
                  onClick={goGallery}
                  className="font-display inline-flex h-14 items-center gap-2 rounded-full bg-[#09234A] px-7 text-[16px] font-medium uppercase tracking-[0.15em] text-[#F8F7F3] transition hover:translate-x-1 hover:bg-[#2a2640] md:px-9 md:text-[18px]"
                >
                  Start — Explore Our Services
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => openInquiry()}
                  className="font-mono-tech border-b border-[#09234A] pb-0.5 text-[11.5px] uppercase tracking-[0.12em] transition hover:opacity-70"
                >
                  Let&apos;s Work Together
                </button>
              </div>
            </div>
          </section>

          {/* Hero Bottom Trust & Contact Bar */}
          <div className="fixed bottom-4 left-5 right-8 z-10 flex flex-wrap items-center justify-between gap-3 md:bottom-6 md:left-11">
            <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.12em] text-[#09234A]/70">
              {BUSINESS_INFO.motto}
            </div>
            <div className="font-mono-tech flex flex-wrap items-center gap-4 text-[10.5px] uppercase tracking-[0.1em]">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="inline-flex items-center gap-1.5 hover:underline"
              >
                <Phone className="h-3 w-3" />
                {BUSINESS_INFO.phoneDisplay}
              </a>
              <a
                href={`mailto:${BUSINESS_INFO.email}`}
                className="inline-flex items-center gap-1.5 hover:underline"
              >
                <Mail className="h-3 w-3" />
                {BUSINESS_INFO.email}
              </a>
              <a
                href={BUSINESS_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#09234A]/10 px-2.5 py-1 hover:bg-[#09234A] hover:text-[#F8F7F3]"
              >
                <MessageCircle className="h-3 w-3" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Drum scroll progress bar */}
          <div
            aria-hidden="true"
            className="fixed right-3.5 top-1/2 z-10 h-[36vh] w-[3px] -translate-y-1/2 rounded bg-[#09234A]/15"
          >
            <div
              ref={progressBarRef}
              className="absolute left-0 h-[22%] w-full rounded bg-[#09234A]"
            />
          </div>
        </>
      )}

      {/* 3D Gallery HUD */}
      {(sceneMode === 'walk' || sceneMode === 'focus') && !overlayActive && (
        <div className="pointer-events-none fixed inset-0 z-10">
          {/* Quick Service Jump Strip */}
          <div className="pointer-events-auto fixed left-4 right-4 top-16 flex items-center gap-1.5 overflow-x-auto pb-1 md:left-7 md:right-7">
            {SERVICE_ITEMS.slice(0, 3).map((svc, idx) => {
              const isActive = focusedIndex === idx;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => sceneRef.current?.jumpToCard(idx)}
                  className={`font-mono-tech shrink-0 rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.08em] backdrop-blur-sm transition ${
                    isActive
                      ? 'bg-[#09234A] text-[#F3C64E]'
                      : 'border border-[#09234A]/25 bg-[#FFFFFF]/80 text-[#09234A] hover:bg-[#09234A] hover:text-[#F8F7F3]'
                  }`}
                >
                  {svc.num} {svc.title}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setListOpen(true)}
              className="font-mono-tech shrink-0 rounded-full border border-[#09234A]/35 bg-[#F3C64E]/90 px-3 py-1 text-[10px] uppercase tracking-[0.08em] text-[#09234A]"
            >
              Browse all {SERVICE_ITEMS.length} services →
            </button>
          </div>

          {/* Left Navigation Arrows */}
          <div className="pointer-events-auto fixed bottom-6 left-4 flex flex-row gap-2.5 md:bottom-auto md:left-7 md:top-1/2 md:-translate-y-1/2 md:flex-col">
            <button
              type="button"
              aria-label="Previous card"
              onClick={() => sceneRef.current?.step(-1)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#09234A] bg-[#FFFFFF]/75 backdrop-blur-sm transition hover:bg-[#09234A] hover:text-[#F8F7F3] md:h-12 md:w-12"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next card"
              onClick={() => sceneRef.current?.step(1)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#09234A] bg-[#FFFFFF]/75 backdrop-blur-sm transition hover:bg-[#09234A] hover:text-[#F8F7F3] md:h-12 md:w-12"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>

          {/* Hints */}
          <div className="font-mono-tech fixed left-4 top-28 max-w-[260px] rounded-xl border border-[#B89543]/25 bg-[#F8F7F3]/90 px-3 py-2 text-[10px] uppercase leading-[1.6] tracking-[0.1em] text-[#09234A]/75 shadow-sm backdrop-blur md:bottom-48 md:left-7 md:top-auto">
            <div>
              {sceneMode === 'focus'
                ? 'Click the card to open details'
                : 'Scroll or drag to explore · use arrows'}
            </div>
            <div>
              {sceneMode === 'focus'
                ? 'Esc or click away to step back'
                : 'Choose a frame to view its details'}
            </div>
          </div>

          {/* Bottom-right Dynamic Caption */}
          <div className="fixed bottom-20 right-4 max-w-[min(31rem,calc(100vw-2rem))] rounded-2xl border border-[#B89543]/35 bg-[#F8F7F3]/92 p-4 text-right shadow-lg backdrop-blur-md md:bottom-7 md:right-7 md:p-5">
            <div className="font-mono-tech mb-1 text-[10.5px] uppercase tracking-[0.12em]">
              {focusedItem
                ? `${focusedItem.num} · ${focusedItem.tagline}`
                : BUSINESS_INFO.motto}
            </div>
            <h2 className="font-display m-0 text-[clamp(32px,5vw,64px)] font-semibold uppercase leading-[0.95] tracking-[0.005em]">
              {focusedItem ? focusedItem.title : 'Our Services'}
            </h2>
            <div className="pointer-events-auto mt-3 flex justify-end gap-4">
              {focusedIndex !== null && (
                <button
                  type="button"
                  onClick={() => handleOpenCard(focusedIndex)}
                  className="font-mono-tech rounded-full bg-[#09234A] px-4 py-1.5 text-[11px] uppercase tracking-[0.1em] text-[#F8F7F3] transition hover:bg-[#2a2640]"
                >
                  Open Details →
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  openInquiry(
                    focusedItem?.category === 'service' ? focusedItem.title : undefined
                  )
                }
                className="font-mono-tech border-b border-[#09234A] pb-0.5 text-[11px] uppercase tracking-[0.12em]"
              >
                Let&apos;s Grow Together →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Service / Company Detail Page */}
      {detailIndex !== null && (
        <ServiceDetailOverlay
          index={detailIndex}
          thumbs={galleryThumbs}
          detailCards={detailCards}
          onClose={() => {
            setDetailIndex(null);
            if (sceneMode === 'focus') {
              sceneRef.current?.backToWalk();
            }
          }}
          onSelectIndex={(idx) => {
            recordViewed(idx);
            setDetailIndex(idx);
          }}
          onInquire={(svc) => openInquiry(svc)}
        />
      )}

      {/* Searchable Catalog Directory */}
      {listOpen && detailIndex === null && (
        <CatalogListOverlay
          thumbs={galleryThumbs}
          onClose={() => {
            setListOpen(false);
            if (webglFailed) setWebglFailed(false);
          }}
          onSelectIndex={(idx) => {
            recordViewed(idx);
            setDetailIndex(idx);
          }}
        />
      )}

      {/* Project Inquiry & Real-Time Lead Drawer */}
      <InquiryDrawer
        open={drawerOpen}
        preselectedService={preselectedService}
        sessionId={sessionId}
        viewedServices={viewedServices}
        sessionStartMs={sessionStartRef.current}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
