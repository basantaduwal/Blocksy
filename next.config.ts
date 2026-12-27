import type { NextConfig } from 'next';

function extractHostname(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    return new URL(rawUrl).hostname;
  } catch {
    return null;
  }
}

const allowedDevOrigins = [
  '*.run.app',
  '**.run.app',
  '*.cloudshell.dev',
  'localhost',
  '127.0.0.1',
];

const appHost = extractHostname(process.env.APP_URL);
if (appHost && !allowedDevOrigins.includes(appHost)) {
  allowedDevOrigins.push(appHost);
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
