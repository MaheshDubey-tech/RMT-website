import type { Metadata, Viewport } from 'next';
import { DM_Mono, Montserrat } from 'next/font/google';
import { BUSINESS_INFO, SERVICE_ITEMS } from '@/data/catalog';
import { SEO_PAGES } from '@/data/seo-pages';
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
  themeColor: '#05070D',
};

export const metadata: Metadata = {
  title: `${BUSINESS_INFO.name} — Complete Marketing Partner`,
  description:
    'A growth marketing partner for ambitious businesses. Rainbow Media Tech brings planning, branding, websites, apps, AI, marketing and media together to build demand and generate qualified leads.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://rmt-website-eta.vercel.app'),
  keywords: [
    'Rainbow Media Tech',
    'Digital Marketing Vasai',
    'Web Development',
    'App Development',
    'AI and Automation',
    'Software Consultancy',
    'Website Development',
    'Video and Reels',
    ...SEO_PAGES.map((page) => page.title),
  ],
  openGraph: {
    title: `${BUSINESS_INFO.name} — Complete Marketing Partner`,
    description:
      'Planning, branding, marketing and growth for ambitious businesses.',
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
      'Digital marketing, SEO, paid advertising, websites, social media, lead generation, automation and creative services for businesses in Vasai-Virar and beyond.',
    email: BUSINESS_INFO.email,
    telephone: BUSINESS_INFO.phoneDisplay,
    areaServed: ['Vasai', 'Vasai-Virar', 'Nalasopara', 'Virar', 'Naigaon', 'Worldwide'],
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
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
