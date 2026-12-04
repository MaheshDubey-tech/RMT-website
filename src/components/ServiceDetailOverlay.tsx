'use client';

import { ArrowLeft, ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { BUSINESS_INFO, CATALOG, type CatalogItem } from '@/data/catalog';

interface ServiceDetailOverlayProps {
  index: number;
  thumbs: string[];
  detailCards: string[];
  onClose: () => void;
  onSelectIndex: (index: number) => void;
  onInquire: (serviceTitle?: string) => void;
}

export function ServiceDetailOverlay({
  index,
  thumbs,
  detailCards,
  onClose,
  onSelectIndex,
  onInquire,
}: ServiceDetailOverlayProps) {
  const item: CatalogItem = CATALOG[index] || CATALOG[0];
  const processItem = CATALOG.find((catalogItem) => catalogItem.id === 'podcast') ?? CATALOG[11];
  const whyItem = CATALOG.find((catalogItem) => catalogItem.id === 'instagram-management') ?? CATALOG[10];
  const valuesItem = CATALOG.find((catalogItem) => catalogItem.id === 'social-paid') ?? CATALOG[9];
  const industriesItem = CATALOG.find((catalogItem) => catalogItem.id === 'photography') ?? CATALOG[12];

  const related = [1, 2, 3, 4].map((offset) => {
    const nextIdx = (index + offset) % CATALOG.length;
    return { idx: nextIdx, item: CATALOG[nextIdx] };
  });

  const accordions = [
    { title: 'Our Process', content: processItem.bullets },
    { title: 'Why Choose Rainbow Media Tech', content: whyItem.bullets },
    { title: 'Core Values', content: valuesItem.bullets },
    { title: 'Industries We Can Serve', content: [industriesItem.bullets.join(' · ')] },
  ];

  return (
    <section
      aria-label={`${item.title} details`}
      className="fixed inset-0 z-20 overflow-y-auto bg-[#FFFFFF] text-[#09234A]"
    >
      <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-10 px-6 pb-20 pt-24 md:grid-cols-[1fr_1.2fr] md:gap-[5vw] md:pt-28">
        <div>
          <button
            type="button"
            onClick={onClose}
            className="font-mono-tech mb-6 inline-flex items-center gap-2 rounded-full border border-[#09234A]/35 bg-[#FFFFFF] px-4 py-2 text-[11px] uppercase tracking-[0.12em] transition hover:bg-[#09234A] hover:text-[#F8F7F3]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to gallery
          </button>

          {detailCards[index] ? (
            <img
              src={detailCards[index]}
              alt={`${item.title} — Rainbow Media Tech`}
              className="mx-auto w-full max-w-[360px] shadow-[0_0_0_10px_#E8D5A1,0_8px_24px_rgba(58,53,80,0.09)] md:sticky md:top-24"
            />
          ) : (
            <div className="mx-auto aspect-[480/646] w-full max-w-[360px] bg-[#F1EEE5] p-8 shadow-[0_0_0_10px_#E8D5A1]">
              <div className="font-mono-tech text-sm">{item.num}</div>
              <h3 className="font-display mt-4 text-4xl uppercase">{item.title}</h3>
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#09234A]/70">
              {item.category === 'service' ? 'Service ' : 'Company '}
              {item.num}
            </span>
            {item.highlightBadge && (
              <span className="font-mono-tech rounded-full bg-[#F3C64E] px-3 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em]">
                {item.highlightBadge}
              </span>
            )}
          </div>

          <h2 className="font-display mt-2 text-4xl font-semibold uppercase leading-none md:text-5xl">
            {item.title}
          </h2>
          <p className="font-editorial mt-2 text-lg italic text-[#09234A]/75">
            {item.tagline}
          </p>

          <div className="mt-5 max-w-[560px] space-y-3 text-[16px] leading-[1.65] text-[#09234A]/80">
            {item.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {item.bullets.length > 0 && (
            <ul className="mt-6 max-w-[560px] divide-y divide-[#09234A]/25 border-t border-b border-[#09234A]/25">
              {item.bullets.map((bullet, idx) => (
                <li key={idx} className="flex gap-3 py-3 text-[15.5px]">
                  <span className="font-mono-tech text-[#09234A]/60">+</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 max-w-[560px] border-t border-[#09234A]/25">
            {accordions.map((acc) => (
              <details
                key={acc.title}
                className="group border-b border-[#09234A]/25"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-[15.5px] font-medium">
                  <span>{acc.title}</span>
                  <span className="font-mono-tech text-base group-open:hidden">+</span>
                  <span className="font-mono-tech hidden text-base group-open:inline">–</span>
                </summary>
                <div className="space-y-1.5 pb-4 text-[14.5px] leading-relaxed text-[#09234A]/75">
                  {acc.content.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              </details>
            ))}
          </div>

          <div className="mt-7 flex max-w-[560px] flex-col gap-3">
            <button
              type="button"
              onClick={() =>
                onInquire(item.category === 'service' ? item.title : undefined)
              }
              className="font-display inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#09234A] px-8 text-lg font-medium uppercase tracking-[0.16em] text-[#F8F7F3] transition hover:translate-x-1 hover:bg-[#2a2640]"
            >
              Let&apos;s Grow Together
              <ArrowRight className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={BUSINESS_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech inline-flex items-center justify-center gap-2 rounded-full border border-[#09234A]/35 px-4 py-2.5 text-[11px] uppercase tracking-[0.1em] transition hover:bg-[#09234A] hover:text-[#F8F7F3]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp Chat
              </a>
              <a
                href={BUSINESS_INFO.phoneHref}
                className="font-mono-tech inline-flex items-center justify-center gap-2 rounded-full border border-[#09234A]/35 px-4 py-2.5 text-[11px] uppercase tracking-[0.1em] transition hover:bg-[#09234A] hover:text-[#F8F7F3]"
              >
                <Phone className="h-3.5 w-3.5" />
                {BUSINESS_INFO.phoneDisplay}
              </a>
            </div>
          </div>

          <div className="font-mono-tech mt-6 flex items-center gap-5 text-[11px] uppercase tracking-[0.1em]">
            <button
              type="button"
              onClick={() => onSelectIndex((index + CATALOG.length - 1) % CATALOG.length)}
              className="hover:underline"
            >
              ← Prev
            </button>
            <span className="text-[#09234A]/65">
              {item.num} / {String(CATALOG.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => onSelectIndex((index + 1) % CATALOG.length)}
              className="hover:underline"
            >
              Next →
            </button>
          </div>
        </div>

        <div className="md:col-span-2 mt-4 rounded bg-[#F1EEE5] p-6 md:p-8">
          <h3 className="font-display mb-5 text-2xl font-semibold uppercase md:text-3xl">
            Explore More Capabilities
          </h3>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {related.map(({ idx, item: rel }) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className="group text-left"
              >
                {thumbs[idx] && (
                  <img
                    src={thumbs[idx]}
                    alt={rel.title}
                    className="mb-3 w-full shadow-[0_0_0_7px_#E8D5A1] transition-transform duration-300 group-hover:-translate-y-1"
                  />
                )}
                <div className="font-medium text-[15px]">{rel.title}</div>
                <div className="font-mono-tech text-[11px] text-[#09234A]/65">
                  {rel.num}
                </div>
              </button>
            ))}
          </div>
        </div>

        <footer className="font-mono-tech md:col-span-2 mt-4 text-center text-[11.5px] uppercase tracking-[0.1em] text-[#09234A]/70">
          <div>{BUSINESS_INFO.name} — {BUSINESS_INFO.tagline}</div>
          <div className="mt-1">
            <a href={`mailto:${BUSINESS_INFO.email}`} className="underline">
              {BUSINESS_INFO.email}
            </a>{' '}
            ·{' '}
            <a href={BUSINESS_INFO.phoneHref} className="underline">
              {BUSINESS_INFO.phoneDisplay}
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
