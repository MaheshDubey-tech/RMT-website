import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BUSINESS_INFO } from '@/data/catalog';
import { SEO_PAGES } from '@/data/seo-pages';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rmt-website-eta.vercel.app';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SEO_PAGES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = SEO_PAGES.find((item) => item.slug === slug);
  if (!page) return {};

  return {
    title: `${page.title} | ${BUSINESS_INFO.name}`,
    description: page.intro,
    alternates: { canonical: `/${page.slug}` },
    openGraph: {
      title: `${page.title} | ${BUSINESS_INFO.name}`,
      description: page.intro,
      url: `${siteUrl}/${page.slug}`,
      type: 'website',
    },
  };
}

export default async function SeoLandingPage({ params }: Props) {
  const { slug } = await params;
  const page = SEO_PAGES.find((item) => item.slug === slug);
  if (!page) notFound();
  const relatedPages = [
    ...SEO_PAGES.filter((item) => item.slug !== page.slug && item.kind === page.kind),
    ...SEO_PAGES.filter((item) => item.kind === 'service' && item.slug !== page.slug),
  ].slice(0, 6);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: page.title,
    serviceType: page.focus,
    description: page.intro,
    areaServed: page.kind === 'industry' ? 'Vasai-Virar' : page.focus.replace(/^.* in /, ''),
    provider: { '@type': 'Organization', name: BUSINESS_INFO.name, url: siteUrl },
  };

  return (
    <main className="min-h-screen bg-[#F8F7F3] text-[#09234A]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="border-b border-[#09234A]/10 bg-[#09234A] text-[#F8F7F3]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 md:px-8">
          <Link href="/" className="font-display text-lg font-semibold tracking-tight md:text-xl">{BUSINESS_INFO.name}</Link>
          <Link href="/" className="rounded-full bg-[#F3C64E] px-4 py-2 text-sm font-semibold text-[#09234A]">Explore services</Link>
        </div>
      </header>

      <article className="mx-auto max-w-6xl px-5 pb-16 pt-10 md:px-8 md:pb-24 md:pt-16">
        <nav aria-label="Breadcrumb" className="mb-7 text-sm text-[#09234A]/65">
          <Link href="/" className="underline decoration-[#B89543]/60 underline-offset-4">Home</Link>
          <span aria-hidden="true" className="px-2">/</span>
          <span>{page.title}</span>
        </nav>

        <div className="max-w-4xl">
          <p className="font-mono-tech mb-4 text-xs uppercase tracking-[0.16em] text-[#735A1E]">
            {page.kind === 'industry' ? 'Solutions by industry' : page.kind === 'location' ? 'Serving the Vasai-Virar region' : 'Digital growth services'}
          </p>
          <h1 className="font-display text-[clamp(2.25rem,7vw,5rem)] font-semibold uppercase leading-[0.99] tracking-tight">{page.title}</h1>
          <p className="font-editorial mt-6 max-w-3xl text-xl leading-relaxed text-[#09234A]/80 md:text-2xl">{page.intro}</p>
          <p className="mt-5 max-w-3xl text-base leading-7 text-[#09234A]/75 md:text-lg">{page.detail}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`mailto:${BUSINESS_INFO.email}?subject=${encodeURIComponent(`Enquiry: ${page.title}`)}`} className="rounded-full bg-[#09234A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#173968]">Discuss your project</a>
            <a href={BUSINESS_INFO.phoneHref} className="rounded-full border border-[#09234A]/25 px-6 py-3 text-sm font-semibold transition hover:bg-[#09234A]/5">Call {BUSINESS_INFO.phoneDisplay}</a>
          </div>
        </div>

        <section className="mt-14 grid gap-8 border-t border-[#09234A]/15 pt-9 md:mt-20 md:grid-cols-[0.8fr_1.2fr] md:gap-14">
          <div>
            <p className="font-mono-tech mb-3 text-xs uppercase tracking-[0.16em] text-[#735A1E]">How we can help</p>
            <h2 className="font-display text-3xl font-semibold uppercase leading-tight">A clear plan for your next step</h2>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {page.services.map((service) => <li key={service} className="rounded-2xl border border-[#09234A]/10 bg-white/70 p-5 text-sm leading-6 shadow-sm">{service}</li>)}
          </ul>
        </section>

        <section className="mt-14 border-t border-[#09234A]/15 pt-9 md:mt-20">
          <p className="font-mono-tech mb-3 text-xs uppercase tracking-[0.16em] text-[#735A1E]">Common questions</p>
          <h2 className="font-display mb-6 text-3xl font-semibold uppercase">Frequently asked questions</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {page.faqs.map((faq) => (
              <details key={faq.question} className="group rounded-2xl border border-[#09234A]/10 bg-white/70 p-5">
                <summary className="cursor-pointer list-none pr-5 font-semibold marker:hidden">{faq.question}<span className="float-right text-[#735A1E] group-open:rotate-45">+</span></summary>
                <p className="mt-3 text-sm leading-6 text-[#09234A]/75">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <nav aria-label="Related local and industry services" className="mt-14 border-t border-[#09234A]/15 pt-8">
          <h2 className="font-display mb-4 text-xl font-semibold uppercase">Explore related services</h2>
          <ul className="flex flex-wrap gap-x-5 gap-y-3 text-sm">
            {relatedPages.map((item) => (
              <li key={item.slug}><Link className="underline decoration-[#B89543] underline-offset-4 hover:text-[#735A1E]" href={`/${item.slug}`}>{item.title}</Link></li>
            ))}
          </ul>
        </nav>

        <aside className="mt-14 rounded-3xl bg-[#09234A] p-6 text-[#F8F7F3] md:mt-20 md:p-10">
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#F3C64E]">Rainbow Media Tech · Based in Vasai</p>
          <div className="mt-3 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div><h2 className="font-display text-2xl font-semibold uppercase md:text-3xl">Let’s plan your next move.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-white/75">Tell us about your goals and service area. We’ll discuss a scope that fits your business.</p></div>
            <a href={`mailto:${BUSINESS_INFO.email}?subject=${encodeURIComponent(`Enquiry: ${page.title}`)}`} className="shrink-0 rounded-full bg-[#F3C64E] px-6 py-3 text-center text-sm font-semibold text-[#09234A]">Start an enquiry</a>
          </div>
        </aside>

        <footer className="mt-10 flex flex-col gap-4 border-t border-[#09234A]/15 pt-6 text-sm text-[#09234A]/70 sm:flex-row sm:items-center sm:justify-between">
          <p>{BUSINESS_INFO.location}</p>
          <Link href="/" className="font-semibold text-[#09234A] underline decoration-[#B89543] underline-offset-4">Return to the 3D services gallery</Link>
        </footer>
      </article>
    </main>
  );
}
