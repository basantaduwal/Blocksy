import type { WebsiteSchema } from '@/src/types/website';

/**
 * Read-only sample schema used strictly when Supabase is unconfigured (?preview=1)
 * so the isolated Website Renderer can be inspected in local preview mode.
 * Live generation endpoints never fall back to this sample.
 */
export const SAMPLE_PREVIEW_WEBSITE: WebsiteSchema = {
  schemaVersion: '1.0',
  site: {
    name: 'Northwind Roasters',
    type: 'Specialty Coffee Roastery',
    description: 'Small-batch single-origin coffee roasted daily in Seattle.',
    tagline: 'Roasted in small batches for curious mornings.',
  },
  theme: {
    style: 'editorial',
    fontHeading: 'Georgia',
    fontBody: 'DM Sans',
    primaryColor: '#8B4513',
    backgroundColor: '#FAF6F0',
    textColor: '#1E1A16',
    borderRadius: 'small',
  },
  sections: [
    {
      id: 'main-nav',
      type: 'navbar',
      layout: 'bar',
      content: {
        heading: 'Northwind',
        button: { label: 'Shop Beans', href: '#offerings', variant: 'primary' },
        items: [
          { title: 'Story', description: 'Our roasting philosophy', meta: '#about' },
          { title: 'Roasts', description: 'Single-origin coffees', meta: '#offerings' },
          { title: 'Pricing', description: 'Weekly subscriptions', meta: '#pricing' },
          { title: 'FAQ', description: 'Brewing and shipping', meta: '#faq' },
        ],
      },
    },
    {
      id: 'hero-intro',
      type: 'hero',
      layout: 'split',
      alignment: 'left',
      content: {
        subheading: 'Autumn Harvest · Seattle, WA',
        heading: 'Thoughtfully roasted coffee from high-altitude family farms.',
        description:
          'We partner directly with growers in Ethiopia, Colombia, and Guatemala to highlight crisp floral notes and balanced sweetness in every bag.',
        button: { label: 'Start Subscription', href: '#pricing', variant: 'primary' },
        secondaryButton: { label: 'Our Story', href: '#about', variant: 'outline' },
        imageAlt: 'Pour-over coffee brewed from freshly roasted whole beans.',
      },
    },
    {
      id: 'offerings',
      type: 'features',
      layout: 'grid-3',
      alignment: 'left',
      background: '#F3ECE2',
      content: {
        subheading: 'Current Releases',
        heading: 'Seasonal single-origin lots',
        description: 'Roasted Monday through Thursday and shipped within 24 hours.',
        items: [
          {
            title: 'Yirgacheffe Worka',
            meta: 'Washed · Light Roast',
            price: '$21',
            description: 'Jasmine blossom, bergamot tea, and white peach finish.',
          },
          {
            title: 'Huila La Palma',
            meta: 'Honey · Medium Roast',
            price: '$19',
            description: 'Caramelized fig, toasted hazelnut, and bright red apple.',
          },
          {
            title: 'Antigua El Valle',
            meta: 'Washed · Espresso',
            price: '$18',
            description: 'Dark cocoa, blood orange zest, and velvety crema.',
          },
        ],
      },
    },
    {
      id: 'pricing',
      type: 'pricing',
      layout: 'grid-3',
      alignment: 'center',
      content: {
        subheading: 'Subscriptions',
        heading: 'Fresh beans on your rhythm',
        items: [
          {
            title: 'Explorer',
            meta: '1 bag · biweekly',
            price: '$19',
            description: 'A rotating single-origin bag picked by our head roaster with tasting notes.',
          },
          {
            title: 'Daily Pour',
            meta: 'Most popular · 2 bags',
            price: '$35',
            description: 'Two 12oz bags delivered every two weeks with free domestic shipping.',
          },
          {
            title: 'Studio Pantry',
            meta: '5lb bulk bag',
            price: '$82',
            description: 'Built for small teams and offices that care about what is in the carafe.',
          },
        ],
      },
    },
    {
      id: 'reviews',
      type: 'testimonials',
      layout: 'grid-3',
      background: '#F3ECE2',
      content: {
        subheading: 'Community',
        heading: 'Loved by home brewers',
        items: [
          {
            title: 'Hannah Brooks',
            meta: 'Portland, OR',
            description:
              'The Yirgacheffe opened completely differently than anything on a grocery shelf. Bright, floral, and effortless to dial in.',
          },
          {
            title: 'David Chen',
            meta: 'Seattle, WA',
            description:
              'Our studio switched to the 5lb pantry plan six months ago and the team still talks about every roast drop.',
          },
          {
            title: 'Priya Patel',
            meta: 'San Francisco, CA',
            description:
              'Consistent roast dates, clear brewing cards, and zero bitterness. Easily my favorite morning ritual.',
          },
        ],
      },
    },
    {
      id: 'faq',
      type: 'faq',
      layout: 'list',
      content: {
        subheading: 'Questions',
        heading: 'Before you brew',
        items: [
          {
            title: 'How fresh is the coffee when it ships?',
            description: 'Every order is roasted to order on Tuesdays and Thursdays and ships the next morning.',
          },
          {
            title: 'Can I pause or skip a delivery?',
            description: 'Yes. You can skip, pause, or swap your roast selection anytime with one click.',
          },
          {
            title: 'Do you grind beans to order?',
            description: 'We offer whole bean plus precision grinds for espresso, pour-over, drip, and French press.',
          },
        ],
      },
    },
    {
      id: 'cta-banner',
      type: 'cta',
      layout: 'centered',
      content: {
        heading: 'Taste the next harvest before it sells out.',
        description: 'Get free shipping on your first tasting box with code FIRSTPOUR.',
        button: { label: 'Claim Tasting Box', href: '#pricing' },
      },
    },
    {
      id: 'site-footer',
      type: 'footer',
      layout: 'columns',
      background: '#1E1A16',
      content: {
        heading: 'Northwind Roasters',
        description: '412 Ballard Ave NW, Seattle · Open daily 7am–4pm.',
        items: [
          { title: 'Roastery', description: 'Wholesale, farm transparency, cupping events.' },
          { title: 'Support', description: 'hello@northwindroasters.example · Orders & shipping.' },
        ],
      },
    },
  ],
};
