import type { Metadata } from 'next';
import { Bricolage_Grotesque, DM_Sans, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/src/components/auth/auth-provider';
import { SmoothScrollProvider } from '@/src/components/providers/smooth-scroll-provider';
import { PageLoader } from '@/src/components/ui/page-loader';
import { NeubrutalistScrollbar } from '@/src/components/ui/neubrutalist-scrollbar';
import './globals.css';

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

function resolveMetadataBase(): URL {
  const candidates = [
    process.env.APP_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    'https://blocksy10.vercel.app',
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      return new URL(candidate);
    } catch {
      // Ignore placeholder or malformed URLs (e.g. "MY_APP_URL")
    }
  }

  return new URL('https://blocksy10.vercel.app');
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: 'Blocksy',
  description:
    'From an idea to a website, in seconds. AI-powered website generator with a Modern Neubrutalist studio interface.',
  openGraph: {
    title: 'Blocksy',
    description:
      'From an idea to a website, in seconds. AI-powered website generator with a Modern Neubrutalist studio interface.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Blocksy',
    description:
      'From an idea to a website, in seconds. AI-powered website generator with a Modern Neubrutalist studio interface.',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bricolageGrotesque.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <PageLoader>
          <SmoothScrollProvider>
            <AuthProvider>{children}</AuthProvider>
            <NeubrutalistScrollbar />
          </SmoothScrollProvider>
        </PageLoader>
      </body>
    </html>
  );
}
