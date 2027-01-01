import { LandingFooter } from '@/src/components/landing/landing-footer';
import { LandingHeader } from '@/src/components/landing/landing-header';
import { PricingSection } from '@/src/components/landing/pricing-section';
import { FaqSection } from '@/src/components/landing/faq-section';

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-bs-canvas text-bs-ink flex flex-col">
      <LandingHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 sm:px-6 lg:px-8">
        <PricingSection />
        <FaqSection />
      </main>
      <LandingFooter />
    </div>
  );
}
