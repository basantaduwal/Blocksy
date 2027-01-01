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

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getBaseUrl();
  return [
    { url: `${origin}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${origin}/pricing`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${origin}/login`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${origin}/signup`, changeFrequency: 'monthly', priority: 0.5 },
  ];
}
