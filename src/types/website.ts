/**
 * Core TypeScript definitions for SiteForge's structured website JSON schema.
 * Generated websites are rendered exclusively via approved React components
 * inside the website renderer — never via arbitrary executable JavaScript.
 */

export type SectionType =
  | 'navbar'
  | 'hero'
  | 'about'
  | 'features'
  | 'services'
  | 'gallery'
  | 'testimonials'
  | 'pricing'
  | 'faq'
  | 'contact'
  | 'cta'
  | 'footer';

export type WebsiteThemeStyle =
  | 'minimal'
  | 'editorial'
  | 'bold'
  | 'corporate'
  | 'playful'
  | 'luxury';

export type WebsiteBorderRadius = 'none' | 'small' | 'medium' | 'large';

export interface WebsiteSiteMeta {
  name: string;
  type: string;
  description: string;
  tagline?: string;
}

export interface WebsiteThemeConfig {
  style: WebsiteThemeStyle;
  fontHeading: string;
  fontBody: string;
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  borderRadius: WebsiteBorderRadius;
}

export interface WebsiteButton {
  label: string;
  href: string;
  variant?: 'primary' | 'secondary' | 'outline';
}

export interface WebsiteSectionItem {
  title: string;
  description: string;
  price?: string;
  meta?: string;
  imageUrl?: string;
}

export interface WebsiteSectionContent {
  heading?: string;
  subheading?: string;
  description?: string;
  button?: WebsiteButton;
  secondaryButton?: WebsiteButton;
  imageUrl?: string;
  imageAlt?: string;
  items?: WebsiteSectionItem[];
}

export interface WebsiteSection {
  id: string;
  type: SectionType;
  layout: string;
  background?: string;
  alignment?: 'left' | 'center' | 'right';
  content: WebsiteSectionContent;
}

export interface WebsiteSchema {
  schemaVersion: '1.0';
  site: WebsiteSiteMeta;
  theme: WebsiteThemeConfig;
  sections: WebsiteSection[];
}
