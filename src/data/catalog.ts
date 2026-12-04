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

export const CARD_PALETTES: readonly [string, string][] = [
  ['#F3C64E', '#09234A'],
  ['#E8E5DC', '#09234A'],
  ['#F8F7F3', '#14294A'],
  ['#09234A', '#F3C64E'],
  ['#D7D1C3', '#14294A'],
  ['#F7EBC5', '#09234A'],
];

const services: Omit<CatalogItem, 'num' | 'category'>[] = [
  { id:'website-development', slug:'website-development', title:'Website Development', tagline:'High-performance websites that build your brand and generate business.', paragraphs:['Modern, fast, conversion-focused websites that showcase your brand, build credibility and bring in qualified leads.'], bullets:['Modern & responsive design','SEO ready','Lead focused','Secure, fast & scalable','Generate business'], accentPaletteIndex:0 },
  { id:'app-development', slug:'app-development', title:'App Development', tagline:'Powerful, user-friendly mobile apps to grow your business.', paragraphs:['Build powerful, user-friendly and scalable mobile apps for customers, teams and partners.'], bullets:['Customer & vendor apps','Custom & scalable','Business process automation','Higher efficiency & growth','iOS and Android'], accentPaletteIndex:1 },
  { id:'crm-billing', slug:'crm-and-billing-software', title:'CRM & Billing Software', tagline:'Customers, operations and payments in one place', paragraphs:['Set up and customize software to manage leads, customers, bookings, invoices and daily operations.'], bullets:['Lead and customer management','Billing and invoicing','Bookings and service management','Reports and business insights'], accentPaletteIndex:2 },
  { id:'ai-business-automation', slug:'ai-and-business-automation', title:'AI & Business Automation', tagline:'Use AI to do more, faster — and grow your business.', paragraphs:['Practical AI tools and automation to reduce manual work, improve customer experience and help you scale.'], bullets:['Task automation','AI assistants & chatbots','Workflow & process automation','Higher productivity & growth','Business productivity'], accentPaletteIndex:3 },
  { id:'voice-ai', slug:'voice-ai-solutions', title:'Voice AI Solutions', tagline:'A smart voice assistant for your business, working 24/7.', paragraphs:['AI voice assistants handle customer calls, answer questions, book services and capture leads around the clock.'], bullets:['Answer customer calls','Book services & appointments','Handle common queries','Work 24/7 automatically','24/7 automated support'], accentPaletteIndex:4 },
  { id:'whatsapp-ai', slug:'ai-whatsapp-solutions', title:'AI WhatsApp Solutions', tagline:'Turn WhatsApp into a 24/7 sales & service channel.', paragraphs:['Answer customer queries, share details, take bookings, collect payments and capture leads automatically on WhatsApp.'], bullets:['Automated customer replies','Service booking & appointments','Offer broadcasts & updates','Lead capture & follow-up'], accentPaletteIndex:5 },
  { id:'booking-systems', slug:'ai-booking-appointment-systems', title:'AI Booking & Appointment Systems', tagline:'Get more bookings with a smart, automated system.', paragraphs:['An AI-powered booking solution that lets customers check availability, book, reschedule, pay and receive reminders.'], bullets:['Online service booking','Automatic reminders & follow-ups','Online payments & invoicing','More bookings & growth','Booking management'], accentPaletteIndex:0 },
  { id:'custom-ai', slug:'custom-ai-solutions', title:'Custom AI Solutions', tagline:'AI solutions tailored to your business', paragraphs:['Industry-specific, no-code AI solutions for customer support, lead generation, bookings, operations and growth.'], bullets:['Industry-specific solutions','No-code deployment','Automate operations','AI reporting and insights'], accentPaletteIndex:1 },
  { id:'social-organic', slug:'social-media-organic-growth', title:'Social Media Marketing (Organic Growth)', tagline:'Build a strong, trusted brand on Instagram, Facebook, YouTube & LinkedIn.', paragraphs:['Strategic, consistent content on Instagram, Facebook, YouTube and LinkedIn that builds trust and drives enquiries.'], bullets:['Engaging reels, posts & carousels','Grow a real audience','Build brand credibility','More enquiries & sales','Content calendars'], accentPaletteIndex:2 },
  { id:'social-paid', slug:'social-media-paid-advertising', title:'Social Media Marketing (Paid Advertising)', tagline:'More leads, bookings and customers with targeted ads.', paragraphs:['ROI-driven campaigns on Facebook, Instagram, YouTube and LinkedIn to reach the right audience and generate quality leads.'], bullets:['Target the right audience','Generate quality leads','Higher conversions & bookings','Better ROI & growth','Campaign optimization'], accentPaletteIndex:3 },
  { id:'instagram-reels-video-production', slug:'instagram-reels-video-production', title:'Instagram Reels & Video Production', tagline:'Short-form videos that build brands & generate business.', paragraphs:['From concept to final edit, create high-quality Instagram Reels and brand videos that tell your story, showcase your services and convert viewers into customers.'], bullets:['Reels concept & scripting','Professional video shooting','Editing & motion graphics','Reels for brand awareness & enquiries'], accentPaletteIndex:4 },
  { id:'instagram-management', slug:'instagram-management-branding', title:'Instagram Management & Branding', tagline:'A strong, engaging and professional Instagram presence', paragraphs:['End-to-end Instagram management with creative content, consistent posting and engagement strategies.'], bullets:['Profile management','Creative posts and carousels','Content calendar and publishing','Brand identity and engagement'], accentPaletteIndex:4 },
  { id:'podcast', slug:'podcast-production', title:'Podcast Production', tagline:'Conversations that build trust and authority', paragraphs:['End-to-end podcast production to share your expertise, build credibility and stay top of mind.'], bullets:['Podcast concept and planning','Studio setup and recording','Audio and video editing','Clips and distribution'], accentPaletteIndex:5 },
  { id:'photography', slug:'photography-brand-shoots', title:'Photography & Professional Brand Shoots', tagline:'High-quality visuals that showcase your brand', paragraphs:['Business portraits and brand shoots that build trust and work across digital platforms.'], bullets:['Corporate and founder portraits','Product photography','Team and office photography','Brand and marketing shoots'], accentPaletteIndex:0 },
  { id:'influencer', slug:'influencer-marketing-collaborations', title:'Influencer Marketing & Collaborations', tagline:'Reach the right audience with trusted voices', paragraphs:['Connect your brand with creators to build awareness, credibility and business impact through authentic content.'], bullets:['Influencer discovery and selection','Collaboration and campaign planning','Content creation and management','Performance tracking and ROI reporting'], accentPaletteIndex:1 },
  { id:'corporate-films', slug:'corporate-films-brand-videos', title:'Corporate Films & Brand Videos', tagline:'Compelling videos that tell your brand story', paragraphs:['High-quality videos that showcase your brand, build trust and drive customer engagement.'], bullets:['Brand films and company profiles','Product and service videos','Customer testimonial videos','Marketing and campaign videos'], accentPaletteIndex:2 },
  { id:'founder-branding', slug:'founder-personal-branding', title:'Founder Personal Branding', tagline:'Build your identity as a thought leader', paragraphs:['Build a strong, authentic personal brand that creates trust, attracts opportunities and supports growth.'], bullets:['Personal brand strategy','Thought leadership content','Professional profile optimization','Visibility and credibility'], accentPaletteIndex:3 },
  { id:'awards', slug:'awards-recognition', title:'Awards & Recognition', tagline:'Make your business noticed, credible and trusted', paragraphs:['Find recognition through relevant awards, nominations and industry platforms.'], bullets:['Award opportunity research','Nomination and application support','Founder and business recognition','Personal brand positioning'], accentPaletteIndex:4 },
  { id:'pr-media', slug:'pr-media-coverage', title:'PR & Media Coverage', tagline:'Build your brand voice across the right platforms', paragraphs:['Get featured in media and industry publications to build credibility, visibility and reputation.'], bullets:['Press releases','Online news and media coverage','Founder interviews and features','Brand reputation building'], accentPaletteIndex:5 },
  { id:'google-ads', slug:'google-ads-lead-generation', title:'Google Ads & Lead Generation', tagline:'Reach high-intent customers with measurable ROI.', paragraphs:['Result-driven Google Ads campaigns to attract ready-to-buy customers and generate quality leads.'], bullets:['Reach customers searching for you','Generate high-quality leads','More bookings & sales','Measurable ROI & growth'], accentPaletteIndex:0 },
  { id:'seo', slug:'search-engine-optimization', title:'Search Engine Optimization (SEO)', tagline:'Get found on Google — and on ChatGPT, Gemini & Perplexity.', paragraphs:['Improve visibility for relevant searches and bring more customers to your business organically, across Google and AI-powered discovery platforms.'], bullets:['Keyword research','On-page optimization','Quality backlinks','Higher Google ranking & AI discovery'], accentPaletteIndex:1 },
  { id:'google-business', slug:'google-business-profile', title:'Google Business Profile (GMB)', tagline:'More calls, visits and customers from Google Maps', paragraphs:['Set up and optimize your local profile to help nearby customers find and trust your business.'], bullets:['Profile setup','Full optimization','Review management','Local lead generation'], accentPaletteIndex:2 },
  { id:'geo', slug:'generative-engine-optimization', title:'Generative Engine Optimization (GEO)', tagline:'Make your business visible on AI platforms', paragraphs:['Improve how your business appears across AI platforms so customers can discover and trust you.'], bullets:['ChatGPT visibility','Gemini optimization','Perplexity presence','AI discovery'], accentPaletteIndex:3 },
  { id:'orm', slug:'online-reputation-management', title:'Online Reputation Management (ORM)', tagline:'Build trust with a stronger online reputation', paragraphs:['Manage reviews and feedback to strengthen your brand image and improve customer confidence.'], bullets:['Review management','Customer feedback','Brand credibility','Trust and conversions'], accentPaletteIndex:4 },
  { id:'outdoor', slug:'outdoor-advertising-hoardings', title:'Outdoor Advertising & Hoardings', tagline:'Increase local visibility and build your brand offline', paragraphs:['Reach local audiences with hoardings, banners and high-traffic location displays.'], bullets:['High local visibility','Reach more people','Build brand recall','Drive enquiries'], accentPaletteIndex:5 },
  { id:'society-promotions', slug:'society-activities-promotions', title:'Society Activities & Promotions', tagline:'Connect with residents and grow locally', paragraphs:['Run society tie-ups, on-ground promotions, service demos and resident offers to build trust and bookings.'], bullets:['Society tie-ups and onboarding','Direct access to residents','Promotions and service demos','Lead generation'], accentPaletteIndex:0 },
  { id:'corporate-promotions', slug:'corporate-activities-promotions', title:'Corporate Activities & Promotions', tagline:'Engage employees and build business opportunities', paragraphs:['Employee engagement, service demos, on-site promotions and corporate offers for brand visibility and qualified leads.'], bullets:['Corporate tie-ups and activations','Direct access to employees','Brand visibility and engagement','B2B leads and bookings'], accentPaletteIndex:1 },
  { id:'pamphlet', slug:'pamphlet-distribution-marketing', title:'Pamphlet Distribution & Marketing', tagline:'Take your business to every home in your target area', paragraphs:['Reach potential customers through strategic flyer distribution in societies, localities and high-footfall areas.'], bullets:['Direct reach to homes','Target specific localities','Build local awareness','Generate enquiries'], accentPaletteIndex:2 },
  { id:'rickshaw', slug:'rickshaw-branding-transit-advertising', title:'Rickshaw Branding & Transit Advertising', tagline:'Turn everyday travel into local brand exposure', paragraphs:['Promote your brand across target areas with auto-rickshaw branding and transit advertising.'], bullets:['High local visibility','Reach thousands daily','Build strong brand recall','Cost-effective local promotion'], accentPaletteIndex:3 },
];

export const CATALOG: CatalogItem[] = [
  ...services.map((service, i) => ({ ...service, num: String(i + 1).padStart(2, '0'), category: 'service' as const })),
  {
    id: 'about-us',
    num: '29',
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
    num: '30',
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
    num: '31',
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
    num: '32',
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
    num: '33',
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
    num: '34',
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
