import type { Metadata, Viewport } from 'next';
import { DM_Mono, Montserrat } from 'next/font/google';
import { BUSINESS_INFO, SERVICE_ITEMS } from '@/data/catalog';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-montserrat',
  display: 'swap',
});

const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-dm-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F8F7F3',
};

export const metadata: Metadata = {
  title: `${BUSINESS_INFO.name} — ${BUSINESS_INFO.tagline}`,
  description:
    'At Rainbow Media Tech, we combine creativity, technology and intelligent strategies — Digital Marketing, App & Web Development, AI Automation, Software Consultancy, and Video Reels.',
  keywords: [
    'Rainbow Media Tech',
    'Digital Marketing Vasai',
    'Web Development',
    'App Development',
    'AI and Automation',
    'Software Consultancy',
    'Website Development',
    'Video and Reels',
  ],
  openGraph: {
    title: `${BUSINESS_INFO.name} — Transforming Ideas Into Digital Success`,
    description:
      'Your Growth Partner for Digital Marketing, Web & App Development, AI Automation, and Creative Media.',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: BUSINESS_INFO.name,
    description:
      'Multidisciplinary digital solutions company offering Digital Marketing, App Development, Web Development, Software Consultancy, AI & Automation, Website Development, and Video Production.',
    email: BUSINESS_INFO.email,
    telephone: BUSINESS_INFO.phoneDisplay,
    areaServed: 'Worldwide',
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Digital Solutions',
      itemListElement: SERVICE_ITEMS.map((item) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: item.title,
          description: item.paragraphs[0],
        },
      })),
    },
  };

  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${dmMono.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
