'use client';

import { useState } from 'react';
import { useThemeSync } from '@/src/hooks/use-theme';
import { ExamplesSection } from './examples-section';
import { FaqSection } from './faq-section';
import { FeaturesSection } from './features-section';
import { HeroSection } from './hero-section';
import { HowItWorksSection } from './how-it-works-section';
import { LandingFooter } from './landing-footer';
import { LandingHeader } from './landing-header';
import { PricingSection } from './pricing-section';
import { ProductPreview } from './product-preview';

export function LandingPageClient() {
  useThemeSync();
  const [prompt, setPrompt] = useState('');

  const handleSelectPrompt = (nextPrompt: string) => {
    setPrompt(nextPrompt);
    const target = document.getElementById('hero-prompt');
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="min-h-screen bg-sf-canvas text-sf-ink flex flex-col">
      <LandingHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8">
        <HeroSection prompt={prompt} onPromptChange={setPrompt} />
        <ProductPreview />
        <HowItWorksSection />
        <FeaturesSection />
        <ExamplesSection onSelectPrompt={handleSelectPrompt} />
        <PricingSection />
        <FaqSection />
      </main>
      <LandingFooter />
    </div>
  );
}
