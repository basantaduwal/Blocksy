export interface ExampleTemplate {
  id: string;
  name: string;
  category: string;
  styleLabel: string;
  imageSrc: string;
  imageAlt: string;
  prompt: string;
  surfaceClass: string;
}

export const EXAMPLE_TEMPLATES: ExampleTemplate[] = [
  {
    id: 'portfolio',
    name: 'Nordic Frame',
    category: 'Photography Portfolio',
    styleLabel: 'Minimal editorial',
    imageSrc: '/images/example-portfolio.jpg',
    imageAlt: 'Sunlit concrete photography gallery displaying framed black-and-white prints',
    prompt:
      'Create a minimal editorial photography portfolio with a full-bleed hero, artist bio, gallery grid, client testimonials, and booking contact form.',
    surfaceClass: 'bg-sf-lavender',
  },
  {
    id: 'roastery',
    name: 'Hearth & Bean',
    category: 'Specialty Coffee Roastery',
    styleLabel: 'Warm artisan',
    imageSrc: '/images/example-roastery.jpg',
    imageAlt: 'Ceramic pour-over coffee dripper and glass carafe on an oak cafe bar',
    prompt:
      'Build a warm website for an independent coffee roastery with a seasonal roast story, menu highlights, wholesale inquiry section, and cafe hours.',
    surfaceClass: 'bg-sf-secondary',
  },
  {
    id: 'saas',
    name: 'Relay Grid',
    category: 'SaaS Product Launch',
    styleLabel: 'Clean dark tech',
    imageSrc: '/images/example-saas.jpg',
    imageAlt: 'Minimal matte dark studio desk with anodized aluminum laptop and notebook',
    prompt:
      'Design a product launch page for a developer workflow tool with a clear hero, interactive feature breakdown, transparent pricing table, and FAQ.',
    surfaceClass: 'bg-sf-mint',
  },
];

export const PROMPT_SUGGESTIONS: string[] = [
  'Photography portfolio with gallery and booking form',
  'Independent coffee roastery with menu and hours',
  'SaaS launch page with features, pricing, and FAQ',
  'Boutique design studio showcasing three case studies',
];

export interface PricingTier {
  id: string;
  name: string;
  audience: string;
  monthlyPrice: number;
  annualPrice: number;
  ctaLabel: string;
  featured?: boolean;
  cardClass: string;
  limits: { label: string; value: string }[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'starter',
    name: 'Starter',
    audience: 'For testing an idea',
    monthlyPrice: 0,
    annualPrice: 0,
    ctaLabel: 'Start free',
    cardClass: 'bg-sf-surface',
    limits: [
      { label: 'Active websites', value: '2 projects' },
      { label: 'AI generations', value: '15 / month' },
      { label: 'Visual inspector', value: 'Included' },
      { label: 'Version history', value: 'Last 3 versions' },
      { label: 'ZIP source export', value: 'Not included' },
    ],
  },
  {
    id: 'builder',
    name: 'Builder',
    audience: 'For founders & freelancers',
    monthlyPrice: 19,
    annualPrice: 15,
    ctaLabel: 'Choose Builder',
    featured: true,
    cardClass: 'bg-sf-accent',
    limits: [
      { label: 'Active websites', value: '15 projects' },
      { label: 'AI generations', value: '200 / month' },
      { label: 'Visual inspector', value: 'Full controls' },
      { label: 'Version history', value: '30-day history' },
      { label: 'ZIP source export', value: 'React + Tailwind' },
    ],
  },
  {
    id: 'studio',
    name: 'Studio',
    audience: 'For teams shipping client sites',
    monthlyPrice: 49,
    annualPrice: 39,
    ctaLabel: 'Choose Studio',
    cardClass: 'bg-sf-lavender',
    limits: [
      { label: 'Active websites', value: 'Unlimited' },
      { label: 'AI generations', value: '1,000 / month' },
      { label: 'Visual inspector', value: 'Full controls' },
      { label: 'Version history', value: 'Unlimited' },
      { label: 'ZIP source export', value: 'Priority exports' },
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
      'No. Only the Blocksy studio interface uses the Modern Neubrutalist theme. Websites you generate follow the visual style described in your prompt — whether minimal editorial, warm artisan, corporate, or bold.',
  },
  {
    id: 'safe-generation',
    question: 'How does Blocksy keep generated sites reliable and safe?',
    answer:
      'Instead of generating arbitrary executable scripts, Blocksy produces structured website JSON validated strictly against approved schemas and renders it with reusable React components.',
  },
  {
    id: 'manual-editing',
    question: 'Can I edit copy, layout, and colors without sending another prompt?',
    answer:
      'Yes. Blocksy pairs conversational AI edits with a direct properties inspector so you can adjust headings, spacing, alignment, buttons, and backgrounds immediately.',
  },
  {
    id: 'code-export',
    question: 'Can I export my finished website code?',
    answer:
      'Source ZIP export is part of our roadmap on Builder and Studio plans, outputting clean React components, Tailwind styling, and setup instructions you can deploy anywhere.',
  },
];
