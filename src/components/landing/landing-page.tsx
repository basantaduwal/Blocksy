'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { MotionConfig } from 'motion/react';
import { useAuth } from '@/src/components/auth/auth-provider';
import { Button } from '@/src/components/ui';
import { useThemeSync } from '@/src/hooks/use-theme';
import { ExamplesSection } from './examples-section';
import { FaqSection } from './faq-section';
import { FeaturesSection } from './features-section';
import { HeroBlockWipeStage, SectionBlendDivider } from './hero-block-wipe';
import { HeroSection } from './hero-section';
import { HowItWorksSection } from './how-it-works-section';
import { LandingFooter } from './landing-footer';
import { LandingHeader } from './landing-header';
import { BlockReveal } from './motion-primitives';
import { PricingSection } from './pricing-section';
import { ProductPreview } from './product-preview';

export function LandingPageClient() {
  useThemeSync();
  const { user } = useAuth();
  const lenis = useLenis();
  const [prompt, setPrompt] = useState('');

  const handleSelectPrompt = (nextPrompt: string) => {
    setPrompt(nextPrompt);
    if (lenis) {
      lenis.scrollTo(0, { duration: 0.9 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.setTimeout(() => {
      document.getElementById('hero-prompt-input')?.focus({ preventScroll: true });
    }, 600);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-bs-canvas text-bs-ink flex flex-col">
        <LandingHeader />

        <main className="w-full flex-1">
          <HeroBlockWipeStage
            hero={<HeroSection prompt={prompt} onPromptChange={setPrompt} />}
          />

          <SectionBlendDivider />

          {/* Main homepage sections following the blended accent block wipe */}
          <div className="relative z-20 w-full bg-bs-canvas">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
              <ProductPreview />
              <HowItWorksSection />
              <FeaturesSection />
              <ExamplesSection onSelectPrompt={handleSelectPrompt} />
              <PricingSection />
              <FaqSection />

              {/* Closing conversion band */}
              <section className="py-12 sm:py-16 border-t-2 border-bs-border">
                <BlockReveal>
                  <div className="rounded-[4px] bs-border-thick bg-bs-accent p-6 sm:p-10 bs-shadow-lg flex flex-col gap-6 md:flex-row md:items-center md:justify-between text-[#171717]">
                    <div className="max-w-xl">
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">
                        Ready to draft your next website?
                      </h2>
                      <p className="mt-2 text-sm sm:text-base text-[#171717]/80">
                        Create a free account to generate structured sites, refine them visually or
                        with AI edits, and export clean React + Tailwind code.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <Link href={user ? '/dashboard' : '/signup'}>
                        <Button
                          variant="surface"
                          size="lg"
                          className="group bg-[#171717] text-white border-[#171717] hover:bg-[#2a2a2a]"
                        >
                          {user ? 'Open Studio' : 'Start free'}
                          <ArrowRight
                            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </Button>
                      </Link>
                      <Link href="/#examples">
                        <Button
                          variant="surface"
                          size="lg"
                          className="bg-white text-[#171717] border-[#171717] hover:bg-[#FDFBF6]"
                        >
                          Explore examples
                        </Button>
                      </Link>
                    </div>
                  </div>
                </BlockReveal>
              </section>
            </div>
          </div>
        </main>

        <LandingFooter />
      </div>
    </MotionConfig>
  );
}
