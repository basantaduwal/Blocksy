import type { WebsiteBorderRadius, WebsiteThemeStyle } from '@/src/types/website';

/**
 * Pure styling, contrast, and URL safety utilities for the isolated Website Renderer.
 * Keeps generated sites visually decoupled from Blocksy's studio UI tokens.
 */

export function isSafeWebsiteHref(raw?: string): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('//')) return false;
  return (
    trimmed.startsWith('#') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:')
  );
}

export function sanitizeWebsiteHref(raw?: string): string {
  return isSafeWebsiteHref(raw) ? (raw as string).trim() : '#';
}

function parseHexColor(hex?: string): { r: number; g: number; b: number } | null {
  if (!hex) return null;
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return {
      r: parseInt(cleaned[0] + cleaned[0], 16),
      g: parseInt(cleaned[1] + cleaned[1], 16),
      b: parseInt(cleaned[2] + cleaned[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return {
      r: parseInt(cleaned.slice(0, 2), 16),
      g: parseInt(cleaned.slice(2, 4), 16),
      b: parseInt(cleaned.slice(4, 6), 16),
    };
  }
  return null;
}

function relativeLuminance(rgb: { r: number; g: number; b: number }): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(rgb.r) + 0.7152 * channel(rgb.g) + 0.0722 * channel(rgb.b);
}

/**
 * Picks high-contrast foreground text (#111111 or #FFFFFF) for any hex background.
 */
export function getContrastTextColor(backgroundHex?: string): '#111111' | '#FFFFFF' {
  const rgb = parseHexColor(backgroundHex);
  if (!rgb) return '#111111';
  const lum = relativeLuminance(rgb);
  return lum > 0.42 ? '#111111' : '#FFFFFF';
}

/**
 * Returns a subtle border color adapted to light or dark generated section backgrounds.
 */
export function getAdaptiveBorderColor(backgroundHex?: string): string {
  const text = getContrastTextColor(backgroundHex);
  return text === '#FFFFFF' ? 'rgba(255,255,255,0.18)' : 'rgba(17,17,17,0.14)';
}

/**
 * Returns a muted surface fill adapted to light or dark generated section backgrounds.
 */
export function getAdaptiveSurfaceColor(backgroundHex?: string): string {
  const text = getContrastTextColor(backgroundHex);
  return text === '#FFFFFF' ? 'rgba(255,255,255,0.06)' : 'rgba(17,17,17,0.04)';
}

export function getRadiusValue(radius: WebsiteBorderRadius): string {
  switch (radius) {
    case 'none':
      return '0px';
    case 'small':
      return '4px';
    case 'medium':
      return '10px';
    case 'large':
      return '20px';
  }
}

export function resolveFontFamily(fontName: string | undefined, fallback: string): string {
  const cleaned = fontName?.replace(/[^a-zA-Z0-9\s-]/g, '').trim();
  if (!cleaned) return fallback;
  return `"${cleaned}", ${fallback}`;
}

export function getStyleTreatment(style: WebsiteThemeStyle): {
  headingWeight: string;
  headingTracking: string;
  cardBorderWidth: string;
  buttonWeight: string;
  sectionPaddingY: string;
} {
  switch (style) {
    case 'editorial':
      return {
        headingWeight: '700',
        headingTracking: '-0.02em',
        cardBorderWidth: '1px',
        buttonWeight: '600',
        sectionPaddingY: '4.5rem',
      };
    case 'bold':
      return {
        headingWeight: '800',
        headingTracking: '-0.03em',
        cardBorderWidth: '2px',
        buttonWeight: '700',
        sectionPaddingY: '4rem',
      };
    case 'luxury':
      return {
        headingWeight: '500',
        headingTracking: '0.01em',
        cardBorderWidth: '1px',
        buttonWeight: '500',
        sectionPaddingY: '5rem',
      };
    case 'playful':
      return {
        headingWeight: '800',
        headingTracking: '-0.02em',
        cardBorderWidth: '2px',
        buttonWeight: '700',
        sectionPaddingY: '4rem',
      };
    case 'corporate':
      return {
        headingWeight: '700',
        headingTracking: '-0.015em',
        cardBorderWidth: '1px',
        buttonWeight: '600',
        sectionPaddingY: '4rem',
      };
    case 'minimal':
    default:
      return {
        headingWeight: '600',
        headingTracking: '-0.02em',
        cardBorderWidth: '1px',
        buttonWeight: '500',
        sectionPaddingY: '4.5rem',
      };
  }
}

export function formatSectionTypeLabel(type: string): string {
  const map: Record<string, string> = {
    navbar: 'Navigation',
    hero: 'Hero',
    about: 'About',
    features: 'Features',
    services: 'Services',
    gallery: 'Gallery',
    testimonials: 'Testimonials',
    pricing: 'Pricing',
    faq: 'FAQ',
    contact: 'Contact',
    cta: 'Call to Action',
    footer: 'Footer',
  };
  return map[type] ?? type;
}
