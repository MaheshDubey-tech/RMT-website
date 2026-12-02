export interface CatalogItem {
  id: string;
  num: string;
  slug: string;
  category: 'service' | 'company';
  title: string;
  tagline: string;
  paragraphs: string[];
  bullets: string[];
  accentPaletteIndex: number;
  highlightBadge?: string;
}

export const BUSINESS_INFO = {
  name: 'Rainbow Media Tech',
  tagline: 'Your Growth Partner.',
  motto: 'You Dream. We Create. Together, We Grow.',
  email: 'rainbowmt.vasai@gmail.com',
  phoneRaw: '8668998536',
  phoneDisplay: '+91 86689 98536',
  phoneHref: 'tel:+918668998536',
  whatsappHref:
    'https://wa.me/918668998536?text=Hi%20Rainbow%20Media%20Tech%2C%20I%20would%20like%20to%20discuss%20a%20project.',
  location: 'Vasai, Maharashtra · Serving Clients Worldwide',
} as const;

export const BUDGET_OPTIONS = [
  'Under ₹25,000 — Starter',
  '₹25,000 – ₹75,000 — Growth',
  '₹75,000 – ₹2,00,000 — Scale',
  '₹2,00,000+ — Enterprise / Custom',
  "Let's discuss",
] as const;

export const TIMELINE_OPTIONS = [
  'Immediate (1–2 weeks)',
  'Within 1 month',
  '1–3 months',
  'Flexible / Exploring',
] as const;

export const RAINBOW_STRIPES = [
  '#F28B82',
  '#FBC85D',
  '#8FD3B6',
  '#7FB2EC',
  '#B79CE8',
] as const;

export const CARD_PALETTES: readonly [string, string][] = [
  ['#FBE46D', '#3A3550'],
  ['#E3D8C8', '#3A3550'],
  ['#F7D2D1', '#2E2925'],
  ['#3A3550', '#FBE46D'],
  ['#B9AEA2', '#2E2925'],
  ['#FCEB93', '#3A3550'],
];

export const CATALOG: CatalogItem[] = [
  {
    id: 'digital-marketing',
    num: '01',
    slug: 'digital-marketing',
    category: 'service',
    title: 'Digital Marketing',
    tagline: 'Performance & Brand Growth',
    paragraphs: [
      'Amplify your brand, reach the right audience and turn digital engagement into meaningful business growth.',
    ],
    bullets: [
      'Search Engine Optimization (SEO)',
      'Social Media Marketing',
      'Google and Meta Advertising',
      'Content Marketing',
      'Brand Strategy',
      'Lead Generation',
      'Campaign Management',
    ],
    accentPaletteIndex: 0,
    highlightBadge: 'ROI Focused',
  },
  {
    id: 'app-development',
    num: '02',
    slug: 'app-development',
    category: 'service',
    title: 'App Development',
    tagline: 'iOS, Android & Cross-Platform',
    paragraphs: [
      'Transform your ideas into intuitive, reliable and scalable mobile applications designed around your business objectives.',
    ],
    bullets: [
      'Android App Development',
      'iOS App Development',
      'Cross-Platform Applications',
      'Custom Business Applications',
      'Mobile UI/UX Design',
      'App Maintenance and Support',
    ],
    accentPaletteIndex: 1,
  },
  {
    id: 'web-development',
    num: '03',
    slug: 'web-development',
    category: 'service',
    title: 'Web Development',
    tagline: 'Full-Stack & SaaS Engineering',
    paragraphs: [
      'Build powerful, secure and scalable web applications that simplify operations and deliver seamless digital experiences.',
    ],
    bullets: [
      'Full-Stack Development',
      'Custom Web Applications',
      'SaaS Platforms',
      'Backend Development',
      'API Development and Integration',
      'Business Management Dashboards',
      'Database Solutions',
    ],
    accentPaletteIndex: 2,
    highlightBadge: 'Scalable Architecture',
  },
  {
    id: 'software-consultancy',
    num: '04',
    slug: 'software-consultancy',
    category: 'service',
    title: 'Software Consultancy',
    tagline: 'Architecture & Digital Strategy',
    paragraphs: [
      'Make informed technology decisions with strategic guidance and customized software solutions aligned with your business requirements.',
    ],
    bullets: [
      'Technology Consulting',
      'Software Architecture',
      'Digital Transformation',
      'Custom Software Solutions',
      'Business Process Optimization',
      'System Integration',
      'Technology Roadmaps',
    ],
    accentPaletteIndex: 3,
  },
  {
    id: 'ai-automation',
    num: '05',
    slug: 'ai-and-automation',
    category: 'service',
    title: 'AI and Automation',
    tagline: 'Intelligent Agents & Workflows',
    paragraphs: [
      'Harness the power of artificial intelligence and automation to reduce manual work, improve productivity and unlock new business opportunities.',
    ],
    bullets: [
      'AI-Powered Chatbots',
      'Intelligent AI Agents',
      'Voice Agents',
      'Workflow Automation',
      'Business Process Automation',
      'AI Integration',
      'Automated Customer Support',
      'Intelligent Data Processing',
    ],
    accentPaletteIndex: 4,
    highlightBadge: 'Next-Gen AI',
  },
  {
    id: 'website-development',
    num: '06',
    slug: 'website-development',
    category: 'service',
    title: 'Website Development',
    tagline: 'High-Converting Web Experiences',
    paragraphs: [
      'Create visually compelling, responsive and high-performing websites that establish credibility and convert visitors into customers.',
    ],
    bullets: [
      'Corporate Websites',
      'E-commerce Websites',
      'Landing Pages',
      'Portfolio Websites',
      'Custom Website Design',
      'CMS Development',
      'Website Maintenance and Optimization',
    ],
    accentPaletteIndex: 5,
  },
  {
    id: 'video-reels',
    num: '07',
    slug: 'video-and-reels',
    category: 'service',
    title: 'Video and Reels',
    tagline: 'Storytelling & Motion Content',
    paragraphs: [
      "Bring your brand's story to life through engaging visual content that captures attention and creates meaningful connections.",
    ],
    bullets: [
      'Instagram Reels',
      'Promotional Videos',
      'Corporate Videos',
      'Product Showcase Videos',
      'Social Media Content',
      'Motion Graphics',
      'Video Editing',
      'Brand Storytelling',
    ],
    accentPaletteIndex: 0,
  },
  {
    id: 'about-us',
    num: '08',
    slug: 'about-us',
    category: 'company',
    title: 'About Us',
    tagline: 'Multidisciplinary Digital Partner',
    paragraphs: [
      'Rainbow Media Tech is a multidisciplinary digital solutions company dedicated to empowering businesses through innovative technology, creative marketing and intelligent automation.',
      'We believe that every business deserves a strong digital presence and the right technology to achieve sustainable growth. Our approach brings strategy, design, development and creativity together under one roof.',
      'Whether you are a startup building your digital identity or an established business looking to scale, we are committed to being your trusted growth partner.',
    ],
    bullets: [],
    accentPaletteIndex: 1,
  },
  {
    id: 'mission-vision',
    num: '09',
    slug: 'mission-and-vision',
    category: 'company',
    title: 'Mission & Vision',
    tagline: 'Purpose & Direction',
    paragraphs: [
      'Our Mission: To empower businesses with accessible, innovative and impactful digital solutions that drive meaningful and sustainable growth.',
      'Our Vision: To become a trusted digital growth partner for businesses by bridging the gap between creativity, technology and business success.',
    ],
    bullets: [],
    accentPaletteIndex: 2,
  },
  {
    id: 'core-values',
    num: '10',
    slug: 'core-values',
    category: 'company',
    title: 'Core Values',
    tagline: 'What Guides Every Project',
    paragraphs: ['What guides every project we take on.'],
    bullets: [
      'Innovation — Continuously exploring better ways to solve business challenges.',
      'Creativity — Turning original ideas into impactful experiences.',
      'Integrity — Building relationships through transparency and trust.',
      'Quality — Prioritizing excellence in every solution.',
      'Collaboration — Growing together with our clients.',
      'Customer-Centricity — Keeping business objectives at the heart of every decision.',
    ],
    accentPaletteIndex: 3,
  },
  {
    id: 'why-choose-us',
    num: '11',
    slug: 'why-choose-us',
    category: 'company',
    title: 'Why Choose Us',
    tagline: 'Everything You Need. One Partner.',
    paragraphs: ['Everything You Need. One Growth Partner.'],
    bullets: [
      'Comprehensive digital solutions under one roof.',
      'Customized strategies for individual business needs.',
      'Creativity backed by technology.',
      'Modern AI and automation capabilities.',
      'Scalable and future-ready solutions.',
      'Business growth-oriented approach.',
      'Commitment to long-term collaboration.',
    ],
    accentPaletteIndex: 4,
  },
  {
    id: 'our-process',
    num: '12',
    slug: 'our-process',
    category: 'company',
    title: 'Our Process',
    tagline: 'From Idea To Continuous Growth',
    paragraphs: ['Five steps from first conversation to continuous growth.'],
    bullets: [
      '01 Discover — We understand your business, challenges, audience and objectives.',
      '02 Strategize — We develop a customized roadmap aligned with your vision.',
      '03 Create — We bring your ideas to life through creativity, design and technology.',
      '04 Launch — We test, refine and deliver your digital solution.',
      '05 Grow — We continuously optimize and explore opportunities for further growth.',
    ],
    accentPaletteIndex: 5,
  },
  {
    id: 'industries',
    num: '13',
    slug: 'industries',
    category: 'company',
    title: 'Industries',
    tagline: 'Sectors We Empower',
    paragraphs: ['Industries We Can Serve.'],
    bullets: [
      'Startups and Entrepreneurs',
      'Small and Medium Businesses',
      'Retail and E-commerce',
      'Education',
      'Healthcare',
      'Real Estate',
      'Hospitality',
      'Professional Services',
      'Corporate Enterprises',
    ],
    accentPaletteIndex: 0,
  },
];

export const SERVICE_ITEMS = CATALOG.filter((c) => c.category === 'service');
