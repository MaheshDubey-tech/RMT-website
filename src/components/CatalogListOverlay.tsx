'use client';

import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CATALOG, SERVICE_ITEMS } from '@/data/catalog';

interface CatalogListOverlayProps {
  thumbs: string[];
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export function CatalogListOverlay({
  thumbs,
  onClose,
  onSelectIndex,
}: CatalogListOverlayProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'service' | 'company'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG.map((item, idx) => ({ item, idx })).filter(({ item }) => {
      if (filter !== 'all' && item.category !== filter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.paragraphs.some((p) => p.toLowerCase().includes(q)) ||
        item.bullets.some((b) => b.toLowerCase().includes(q))
      );
    });
  }, [query, filter]);

  return (
    <section
      aria-label="All Services and Company Directory"
      className="fixed inset-0 z-20 overflow-y-auto bg-[#FFFFFF] px-5 pb-24 pt-24 text-[#09234A] md:px-12 md:pt-28"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#09234A]/20 pb-6">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#09234A]/65">
              Complete Directory · {CATALOG.length} Cards
            </p>
            <h2 className="font-display mt-1 text-3xl font-semibold uppercase md:text-5xl">
              Rainbow Media Tech — Services &amp; Info
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="font-mono-tech inline-flex items-center gap-2 rounded-full border border-[#09234A]/35 px-4 py-2 text-[11px] uppercase tracking-[0.12em] transition hover:bg-[#09234A] hover:text-[#F8F7F3]"
          >
            <X className="h-3.5 w-3.5" />
            Close List
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: `All (${CATALOG.length})` },
                { id: 'service', label: `Services (${SERVICE_ITEMS.length})` },
                { id: 'company', label: 'About & Process (6)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`font-mono-tech rounded-full px-4 py-1.5 text-[11px] uppercase tracking-[0.1em] transition ${
                  filter === tab.id
                    ? 'bg-[#09234A] text-[#F8F7F3]'
                    : 'border border-[#09234A]/30 hover:bg-[#09234A]/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#09234A]/50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search SEO, AI, Apps, Web..."
              aria-label="Search services"
              className="w-full rounded-full border border-[#09234A]/30 bg-white/70 py-2 pl-10 pr-4 text-sm outline-none focus:border-[#09234A]"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-16 rounded-lg border border-dashed border-[#09234A]/30 p-12 text-center">
            <p className="text-lg">No matching services found for &ldquo;{query}&rdquo;.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setFilter('all');
              }}
              className="font-mono-tech mt-4 rounded-full bg-[#09234A] px-5 py-2 text-xs uppercase tracking-[0.1em] text-[#F8F7F3]"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filtered.map(({ item, idx }) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className="group text-left"
              >
                {thumbs[idx] ? (
                  <img
                    src={thumbs[idx]}
                    alt={item.title}
                    className="mb-3 w-full shadow-[0_0_0_7px_#E8D5A1] transition-transform duration-300 group-hover:-translate-y-1.5"
                  />
                ) : (
                  <div className="mb-3 aspect-[480/646] w-full bg-[#F1EEE5] p-4 shadow-[0_0_0_7px_#E8D5A1]" />
                )}
                <div className="font-medium text-[15px] leading-snug">{item.title}</div>
                <div className="font-mono-tech mt-0.5 text-[11px] text-[#09234A]/65">
                  {item.num} · {item.category === 'service' ? 'Service' : 'Company'}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
