import type {
  SectionType,
  WebsiteSchema,
  WebsiteSection,
  WebsiteSectionContent,
  WebsiteSectionItem,
  WebsiteSiteMeta,
  WebsiteThemeConfig,
} from '@/src/types/website';

/**
 * Pure immutable transformation utilities for the Blocksy Three-Panel Visual Editor.
 * Zero DOM/React/SDK imports so every operation is cleanly unit-tested via node:test.
 */

export const SECTION_TYPE_CATALOG: readonly {
  type: SectionType;
  label: string;
  description: string;
}[] = [
  { type: 'hero', label: 'Hero', description: 'Main headline, intro copy, and primary call to action.' },
  { type: 'features', label: 'Features', description: 'Multi-column highlight cards for key benefits.' },
  { type: 'about', label: 'About', description: 'Story, mission, or company overview section.' },
  { type: 'services', label: 'Services', description: 'Offerings, packages, or capabilities grid.' },
  { type: 'gallery', label: 'Gallery', description: 'Showcase grid for portfolio or product work.' },
  { type: 'testimonials', label: 'Testimonials', description: 'Customer quotes and social proof cards.' },
  { type: 'pricing', label: 'Pricing', description: 'Tier comparison cards with prices and details.' },
  { type: 'faq', label: 'FAQ', description: 'Expandable question-and-answer accordion.' },
  { type: 'cta', label: 'Call to Action', description: 'Focused banner inviting visitors to take action.' },
  { type: 'contact', label: 'Contact', description: 'Contact details alongside a simple inquiry layout.' },
  { type: 'navbar', label: 'Navigation', description: 'Top header bar with links and primary action.' },
  { type: 'footer', label: 'Footer', description: 'Closing band with links and brand summary.' },
] as const;

export const EDITOR_FONT_PRESETS: readonly string[] = [
  'Inter',
  'DM Sans',
  'Bricolage Grotesque',
  'Space Grotesk',
  'Plus Jakarta Sans',
  'Georgia',
  'Playfair Display',
  'Lora',
  'JetBrains Mono',
];

export function buildUniqueSectionId(base: string, existingIds: readonly string[]): string {
  const normalized =
    base
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'section';
  const taken = new Set(existingIds);
  if (!taken.has(normalized)) return normalized;
  let counter = 2;
  while (taken.has(`${normalized}-${counter}`)) {
    counter += 1;
  }
  return `${normalized}-${counter}`;
}

export function createDefaultSection(type: SectionType, existingIds: readonly string[]): WebsiteSection {
  const id = buildUniqueSectionId(type, existingIds);

  switch (type) {
    case 'navbar':
      return {
        id,
        type,
        layout: 'bar',
        content: {
          heading: 'Brand',
          button: { label: 'Get Started', href: '#cta', variant: 'primary' },
          items: [
            { title: 'About', description: 'Learn more about us', meta: '#about' },
            { title: 'Features', description: 'What we offer', meta: '#features' },
            { title: 'Pricing', description: 'Plans and rates', meta: '#pricing' },
          ],
        },
      };
    case 'hero':
      return {
        id,
        type,
        layout: 'split',
        alignment: 'left',
        content: {
          subheading: 'New Release',
          heading: 'Build something remarkable with clarity and speed.',
          description: 'Introduce your value proposition clearly and guide visitors toward one focused next step.',
          button: { label: 'Get Started', href: '#contact', variant: 'primary' },
          secondaryButton: { label: 'Learn More', href: '#features', variant: 'outline' },
          imageAlt: 'Showcase preview of the product or studio.',
        },
      };
    case 'about':
      return {
        id,
        type,
        layout: 'grid-3',
        alignment: 'left',
        content: {
          subheading: 'Our Story',
          heading: 'Crafted with purpose from day one',
          description: 'Share the people, craft, and principles that shape your work.',
          items: [
            { title: 'Independent', description: 'Focused on long-term quality over shortcuts.' },
            { title: 'Transparent', description: 'Clear communication and honest expectations.' },
            { title: 'Human-Centered', description: 'Designed around real workflows and everyday needs.' },
          ],
        },
      };
    case 'features':
      return {
        id,
        type,
        layout: 'grid-3',
        alignment: 'left',
        content: {
          subheading: 'Capabilities',
          heading: 'Everything you need to move faster',
          description: 'Highlight the three to six strengths that set you apart.',
          items: [
            { title: 'Fast setup', meta: '01', description: 'Launch in minutes with thoughtful defaults.' },
            { title: 'Flexible control', meta: '02', description: 'Customize layouts, colors, and content effortlessly.' },
            { title: 'Built to scale', meta: '03', description: 'Clean structure that grows alongside your team.' },
          ],
        },
      };
    case 'services':
      return {
        id,
        type,
        layout: 'grid-3',
        alignment: 'left',
        content: {
          subheading: 'Services',
          heading: 'How we help teams succeed',
          items: [
            { title: 'Strategy', price: 'From $2,500', description: 'Clear roadmap and audience positioning.' },
            { title: 'Design', price: 'From $4,000', description: 'Cohesive identity, UI systems, and prototypes.' },
            { title: 'Build', price: 'From $6,500', description: 'Production-ready engineering and launch support.' },
          ],
        },
      };
    case 'gallery':
      return {
        id,
        type,
        layout: 'grid-3',
        alignment: 'left',
        content: {
          subheading: 'Selected Work',
          heading: 'Recent projects',
          items: [
            { title: 'Project One', meta: 'Brand Identity', description: 'Editorial visual system and web launch.' },
            { title: 'Project Two', meta: 'Product Design', description: 'End-to-end interface redesign for growth.' },
            { title: 'Project Three', meta: 'Campaign', description: 'Digital storytelling across desktop and mobile.' },
          ],
        },
      };
    case 'testimonials':
      return {
        id,
        type,
        layout: 'grid-3',
        alignment: 'left',
        content: {
          subheading: 'Testimonials',
          heading: 'Trusted by people who care about craft',
          items: [
            {
              title: 'Alex Morgan',
              meta: 'Founder, Studio North',
              description: 'We launched in half the time we expected and our site immediately felt sharper.',
            },
            {
              title: 'Maya Lin',
              meta: 'Product Lead, Fieldwork',
              description: 'Every detail feels intentional, responsive, and easy to update as we ship.',
            },
          ],
        },
      };
    case 'pricing':
      return {
        id,
        type,
        layout: 'grid-3',
        alignment: 'center',
        content: {
          subheading: 'Pricing',
          heading: 'Simple plans that grow with you',
          items: [
            { title: 'Starter', meta: 'Solo', price: '$0', description: 'Explore the essentials with zero commitment.' },
            { title: 'Pro', meta: 'Most popular', price: '$24', description: 'Everything growing teams need every month.' },
            { title: 'Team', meta: 'Multi-seat', price: '$69', description: 'Collaboration, priority support, and scale.' },
          ],
        },
      };
    case 'faq':
      return {
        id,
        type,
        layout: 'list',
        alignment: 'left',
        content: {
          subheading: 'FAQ',
          heading: 'Frequently asked questions',
          items: [
            { title: 'How quickly can we get started?', description: 'Most teams are up and running in under ten minutes.' },
            { title: 'Can I customize colors and copy later?', description: 'Yes, update every section directly in the visual editor anytime.' },
          ],
        },
      };
    case 'contact':
      return {
        id,
        type,
        layout: 'split',
        alignment: 'left',
        content: {
          subheading: 'Contact',
          heading: 'Let us talk about your project',
          description: 'Send a note and we will respond within one business day.',
          button: { label: 'Send Message', href: 'mailto:hello@example.com', variant: 'primary' },
          items: [
            { title: 'Email', description: 'hello@example.com' },
            { title: 'Hours', description: 'Monday – Friday, 9am to 5pm' },
          ],
        },
      };
    case 'cta':
      return {
        id,
        type,
        layout: 'centered',
        alignment: 'center',
        content: {
          heading: 'Ready to launch your next chapter?',
          description: 'Start building today and share something your audience remembers.',
          button: { label: 'Get Started Now', href: '#contact' },
        },
      };
    case 'footer':
      return {
        id,
        type,
        layout: 'columns',
        content: {
          heading: 'Your Brand',
          description: 'Thoughtful digital experiences built to last.',
          items: [
            { title: 'Company', description: 'About, Work, Careers' },
            { title: 'Contact', description: 'hello@example.com' },
          ],
        },
      };
  }
}

export function createBlankWebsiteSchema(projectName: string, description?: string | null): WebsiteSchema {
  const safeName = projectName.trim().slice(0, 80) || 'Untitled Website';
  const safeDesc =
    description?.trim().slice(0, 300) || `Website built with Blocksy for ${safeName}.`;

  const nav = createDefaultSection('navbar', []);
  nav.content.heading = safeName;
  const hero = createDefaultSection('hero', [nav.id]);
  hero.content.heading = `Welcome to ${safeName}`;
  hero.content.description = safeDesc;
  const features = createDefaultSection('features', [nav.id, hero.id]);
  const footer = createDefaultSection('footer', [nav.id, hero.id, features.id]);
  footer.content.heading = safeName;

  return {
    schemaVersion: '1.0',
    site: {
      name: safeName,
      type: 'Website',
      description: safeDesc,
      tagline: 'Crafted cleanly in Blocksy.',
    },
    theme: {
      style: 'minimal',
      fontHeading: 'DM Sans',
      fontBody: 'DM Sans',
      primaryColor: '#1E3A8A',
      backgroundColor: '#FAFAF7',
      textColor: '#171717',
      borderRadius: 'small',
    },
    sections: [nav, hero, features, footer],
  };
}

export function updateSection(
  schema: WebsiteSchema,
  sectionId: string,
  updater: (section: WebsiteSection) => WebsiteSection
): WebsiteSchema {
  return {
    ...schema,
    sections: schema.sections.map((section) =>
      section.id === sectionId ? updater(section) : section
    ),
  };
}

export function updateSectionContent(
  schema: WebsiteSchema,
  sectionId: string,
  patch: Partial<WebsiteSectionContent>
): WebsiteSchema {
  return updateSection(schema, sectionId, (section) => ({
    ...section,
    content: {
      ...section.content,
      ...patch,
    },
  }));
}

export function moveSection(
  schema: WebsiteSchema,
  sectionId: string,
  direction: 'up' | 'down'
): WebsiteSchema {
  const index = schema.sections.findIndex((s) => s.id === sectionId);
  if (index === -1) return schema;
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= schema.sections.length) return schema;

  const next = [...schema.sections];
  const [moved] = next.splice(index, 1);
  next.splice(targetIndex, 0, moved);
  return { ...schema, sections: next };
}

export function duplicateSection(
  schema: WebsiteSchema,
  sectionId: string
): { schema: WebsiteSchema; newSectionId: string | null } {
  if (schema.sections.length >= 20) return { schema, newSectionId: null };
  const index = schema.sections.findIndex((s) => s.id === sectionId);
  if (index === -1) return { schema, newSectionId: null };

  const source = schema.sections[index];
  const existingIds = schema.sections.map((s) => s.id);
  const newId = buildUniqueSectionId(source.id, existingIds);
  const copy: WebsiteSection = {
    ...source,
    id: newId,
    content: {
      ...source.content,
      button: source.content.button ? { ...source.content.button } : undefined,
      secondaryButton: source.content.secondaryButton
        ? { ...source.content.secondaryButton }
        : undefined,
      items: source.content.items ? source.content.items.map((item) => ({ ...item })) : undefined,
    },
  };

  const next = [...schema.sections];
  next.splice(index + 1, 0, copy);
  return {
    schema: { ...schema, sections: next },
    newSectionId: newId,
  };
}

export function deleteSection(
  schema: WebsiteSchema,
  sectionId: string
): { schema: WebsiteSchema; nextSelectedId: string | null } {
  if (schema.sections.length <= 1) {
    return { schema, nextSelectedId: sectionId };
  }
  const index = schema.sections.findIndex((s) => s.id === sectionId);
  if (index === -1) {
    return { schema, nextSelectedId: schema.sections[0]?.id ?? null };
  }
  const next = schema.sections.filter((s) => s.id !== sectionId);
  const nextSelected = next[Math.min(index, next.length - 1)]?.id ?? null;
  return {
    schema: { ...schema, sections: next },
    nextSelectedId: nextSelected,
  };
}

export function addSection(
  schema: WebsiteSchema,
  type: SectionType,
  afterSectionId?: string | null
): { schema: WebsiteSchema; newSectionId: string | null } {
  if (schema.sections.length >= 20) return { schema, newSectionId: null };
  const section = createDefaultSection(
    type,
    schema.sections.map((s) => s.id)
  );
  const next = [...schema.sections];
  const insertAfterIndex = afterSectionId
    ? next.findIndex((s) => s.id === afterSectionId)
    : -1;

  if (insertAfterIndex >= 0) {
    next.splice(insertAfterIndex + 1, 0, section);
  } else {
    // Place new body sections right before the footer when one exists.
    const footerIndex = next.findIndex((s) => s.type === 'footer');
    if (footerIndex >= 0 && type !== 'footer' && type !== 'navbar') {
      next.splice(footerIndex, 0, section);
    } else if (type === 'navbar') {
      next.unshift(section);
    } else {
      next.push(section);
    }
  }

  return {
    schema: { ...schema, sections: next },
    newSectionId: section.id,
  };
}

export function updateSectionItem(
  schema: WebsiteSchema,
  sectionId: string,
  itemIndex: number,
  patch: Partial<WebsiteSectionItem>
): WebsiteSchema {
  return updateSection(schema, sectionId, (section) => {
    const items = [...(section.content.items ?? [])];
    if (!items[itemIndex]) return section;
    items[itemIndex] = { ...items[itemIndex], ...patch };
    return {
      ...section,
      content: { ...section.content, items },
    };
  });
}

export function addSectionItem(schema: WebsiteSchema, sectionId: string): WebsiteSchema {
  return updateSection(schema, sectionId, (section) => {
    const items = [...(section.content.items ?? [])];
    if (items.length >= 24) return section;
    items.push({
      title: `Item ${items.length + 1}`,
      description: 'Describe this highlight, plan, or link concisely.',
    });
    return {
      ...section,
      content: { ...section.content, items },
    };
  });
}

export function removeSectionItem(
  schema: WebsiteSchema,
  sectionId: string,
  itemIndex: number
): WebsiteSchema {
  return updateSection(schema, sectionId, (section) => {
    const items = (section.content.items ?? []).filter((_, idx) => idx !== itemIndex);
    return {
      ...section,
      content: { ...section.content, items },
    };
  });
}

export function moveSectionItem(
  schema: WebsiteSchema,
  sectionId: string,
  itemIndex: number,
  direction: 'up' | 'down'
): WebsiteSchema {
  return updateSection(schema, sectionId, (section) => {
    const items = [...(section.content.items ?? [])];
    const target = direction === 'up' ? itemIndex - 1 : itemIndex + 1;
    if (itemIndex < 0 || itemIndex >= items.length || target < 0 || target >= items.length) {
      return section;
    }
    const [moved] = items.splice(itemIndex, 1);
    items.splice(target, 0, moved);
    return {
      ...section,
      content: { ...section.content, items },
    };
  });
}

export function updateSiteMeta(
  schema: WebsiteSchema,
  patch: Partial<WebsiteSiteMeta>
): WebsiteSchema {
  return {
    ...schema,
    site: {
      ...schema.site,
      ...patch,
    },
  };
}

export function updateThemeConfig(
  schema: WebsiteSchema,
  patch: Partial<WebsiteThemeConfig>
): WebsiteSchema {
  return {
    ...schema,
    theme: {
      ...schema.theme,
      ...patch,
    },
  };
}

export function schemasEqual(a: WebsiteSchema | null, b: WebsiteSchema | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return JSON.stringify(a) === JSON.stringify(b);
}
