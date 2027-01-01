export interface ExampleTemplate {
  id: string;
  name: string;
  category: string;
  styleLabel: string;
  designDirection: string;
  imageSrc: string;
  imageAlt: string;
  prompt: string;
  surfaceClass: string;
  preview: {
    canvasBg: string;
    surfaceBg: string;
    textColor: string;
    mutedColor: string;
    accentColor: string;
    accentTextColor: string;
    borderColor: string;
    navLinks: string[];
    eyebrow: string;
    headline: string;
    ctaLabel: string;
    headingStyle: string;
    buttonRadiusClass: string;
    palette: string[];
    isDark?: boolean;
  };
}

export const EXAMPLE_TEMPLATES: ExampleTemplate[] = [
  {
    id: 'portfolio',
    name: 'Nordic Frame',
    category: 'Photography Portfolio',
    styleLabel: 'Minimal editorial',
    designDirection: 'Warm stone canvas, crisp hairlines, generous whitespace, and understated type.',
    imageSrc: '/images/example-portfolio.jpg',
    imageAlt: 'Sunlit concrete photography gallery displaying framed black-and-white prints',
    prompt:
      'Create a minimal editorial photography portfolio with a full-bleed hero, artist bio, gallery grid, client testimonials, and booking contact form.',
    surfaceClass: 'bg-[#FAF8F5]',
    preview: {
      canvasBg: '#FAF8F5',
      surfaceBg: '#FFFFFF',
      textColor: '#1C1B19',
      mutedColor: '#66615A',
      accentColor: '#1C1B19',
      accentTextColor: '#FAF8F5',
      borderColor: '#E5E0D8',
      navLinks: ['Work', 'Bio', 'Inquire'],
      eyebrow: 'Architectural Monograph',
      headline: 'Light, concrete & quiet spaces.',
      ctaLabel: 'View archive',
      headingStyle: 'font-serif font-medium tracking-tight',
      buttonRadiusClass: 'rounded-none',
      palette: ['#FAF8F5', '#1C1B19', '#9A9285'],
    },
  },
  {
    id: 'roastery',
    name: 'Hearth & Bean',
    category: 'Specialty Coffee Roastery',
    styleLabel: 'Warm artisan',
    designDirection: 'Cream paper tones, espresso ink, terracotta highlights, and inviting copy.',
    imageSrc: '/images/example-roastery.jpg',
    imageAlt: 'Ceramic pour-over coffee dripper and glass carafe on an oak cafe bar',
    prompt:
      'Build a warm website for an independent coffee roastery with a seasonal roast story, menu highlights, wholesale inquiry section, and cafe hours.',
    surfaceClass: 'bg-[#F6EFE4]',
    preview: {
      canvasBg: '#F6EFE4',
      surfaceBg: '#FFFBF5',
      textColor: '#2B1D14',
      mutedColor: '#6B5240',
      accentColor: '#B35A2F',
      accentTextColor: '#FFFBF5',
      borderColor: '#E2D4C0',
      navLinks: ['Roasts', 'Bar', 'Wholesale'],
      eyebrow: 'Small-Batch · Portland',
      headline: 'Seasonal single-origin pours.',
      ctaLabel: 'See roast menu',
      headingStyle: 'font-serif font-semibold tracking-tight',
      buttonRadiusClass: 'rounded-full',
      palette: ['#F6EFE4', '#B35A2F', '#2B1D14'],
    },
  },
  {
    id: 'saas',
    name: 'Relay Grid',
    category: 'SaaS Product Launch',
    styleLabel: 'Clean dark tech',
    designDirection: 'Deep slate surface, sharp grid contrast, crisp sans-serif, and cobalt actions.',
    imageSrc: '/images/example-saas.jpg',
    imageAlt: 'Minimal matte dark studio desk with anodized aluminum laptop and notebook',
    prompt:
      'Design a product launch page for a developer workflow tool with a clear hero, feature breakdown, transparent pricing table, and FAQ.',
    surfaceClass: 'bg-[#0F1318]',
    preview: {
      canvasBg: '#0F1318',
      surfaceBg: '#171C24',
      textColor: '#F3F6FA',
      mutedColor: '#98A4B5',
      accentColor: '#3B82F6',
      accentTextColor: '#FFFFFF',
      borderColor: '#252C38',
      navLinks: ['Features', 'Pricing', 'FAQ'],
      eyebrow: 'Release Workflows',
      headline: 'Ship releases without friction.',
      ctaLabel: 'Read docs',
      headingStyle: 'font-sans font-bold tracking-tight',
      buttonRadiusClass: 'rounded-md',
      palette: ['#0F1318', '#3B82F6', '#F3F6FA'],
      isDark: true,
    },
  },
];

export interface PricingTier {
  id: string;
  name: string;
  statusLabel: string;
  isAvailableNow: boolean;
  audience: string;
  monthlyPrice: number;
  annualPrice: number;
  ctaLabel: string;
  ctaNote: string;
  featured?: boolean;
  cardClass: string;
  limits: { label: string; value: string }[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    statusLabel: 'Available now',
    isAvailableNow: true,
    audience: 'Full working access during early access',
    monthlyPrice: 0,
    annualPrice: 0,
    ctaLabel: 'Start free',
    ctaNote: 'No credit card required. No enforced caps yet.',
    cardClass: 'bg-bs-surface',
    limits: [
      { label: 'Projects & accounts', value: 'Available (RLS)' },
      { label: 'AI generation & edits', value: 'Included today' },
      { label: 'Visual inspector', value: 'Full controls' },
      { label: 'Version history & restore', value: 'Included' },
      { label: 'ZIP source export', value: 'React + Tailwind' },
    ],
  },
  {
    id: 'builder',
    name: 'Builder',
    statusLabel: 'Planned',
    isAvailableNow: false,
    audience: 'Proposed tier for founders & freelancers',
    monthlyPrice: 19,
    annualPrice: 15,
    ctaLabel: 'Coming soon',
    ctaNote: 'Billing and usage caps are not active yet.',
    featured: true,
    cardClass: 'bg-bs-accent',
    limits: [
      { label: 'Planned projects limit', value: '15 projects' },
      { label: 'Planned AI generations', value: '200 / month' },
      { label: 'Visual inspector', value: 'Full controls' },
      { label: 'Planned version history', value: '30-day history' },
      { label: 'ZIP source export', value: 'React + Tailwind' },
    ],
  },
  {
    id: 'studio',
    name: 'Studio',
    statusLabel: 'Planned',
    isAvailableNow: false,
    audience: 'Proposed tier for teams shipping client sites',
    monthlyPrice: 49,
    annualPrice: 39,
    ctaLabel: 'Coming soon',
    ctaNote: 'Billing and priority exports are not active yet.',
    cardClass: 'bg-bs-lavender',
    limits: [
      { label: 'Planned projects limit', value: 'Unlimited' },
      { label: 'Planned AI generations', value: '1,000 / month' },
      { label: 'Visual inspector', value: 'Full controls' },
      { label: 'Planned version history', value: 'Unlimited' },
      { label: 'Planned export queue', value: 'Priority exports' },
    ],
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'style-isolation',
    question: 'Will generated websites look Neubrutalist like the Blocksy editor?',
    answer:
      'No. Only the Blocksy studio interface uses the Modern Neubrutalist theme. Generated sites use their own isolated palette, font pairing, corner radius, and layout style based on your prompt.',
  },
  {
    id: 'safe-generation',
    question: 'How does Blocksy keep generated sites reliable and safe?',
    answer:
      'Instead of generating arbitrary executable scripts, Blocksy creates structured website JSON covering 12 section types, validates every response strictly with Zod, and renders it through reusable React components.',
  },
  {
    id: 'manual-editing',
    question: 'What can I edit directly without sending another AI prompt?',
    answer:
      'Inside the visual inspector you can edit section headings, subheadings, descriptions, hero image URL, alignment, section background color, primary and secondary buttons, and repeating items — plus theme fonts, style preset, corner radius, and palette colors.',
  },
  {
    id: 'versions-and-security',
    question: 'Are my projects private, and can I undo or restore earlier versions?',
    answer:
      'Yes. Authentication uses Supabase Auth, API routes verify your session token, and PostgreSQL Row Level Security scopes projects, versions, and generations to your account. Restoring an older version saves it as a new snapshot so history is preserved.',
  },
  {
    id: 'code-export',
    question: 'Can I export my finished website source code today?',
    answer:
      'Yes. ZIP source export is implemented and available right now. Every export downloads a standalone React 19, Vite, Tailwind CSS v4, and TypeScript project archive ready to run locally or deploy.',
  },
  {
    id: 'pricing-status',
    question: 'Are paid plans and subscription limits enforced right now?',
    answer:
      'Not yet. Starter is free to use today with full access to every working feature — including AI generation, targeted edits, version restore, and ZIP export. Builder and Studio reflect planned pricing and future limits before payment integration is added.',
  },
];
