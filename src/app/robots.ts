import type { MetadataRoute } from 'next';

function getBaseUrl(): string {
  const raw = process.env.APP_URL?.trim();
  if (raw) {
    try {
      return new URL(raw).origin;
    } catch {
      // Fallback below
    }
  }
  return 'http://localhost:3000';
}

export default function robots(): MetadataRoute.Robots {
  const origin = getBaseUrl();
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/pricing', '/login', '/signup'],
      disallow: ['/api/', '/dashboard', '/projects/'],
    },
    sitemap: `${origin}/sitemap.xml`,
  };
}
