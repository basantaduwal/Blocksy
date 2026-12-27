import { Card, CardDescription, CardHeader, CardTitle } from '@/src/components/ui';

export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-20 py-12 sm:py-16 border-b-2 border-sf-border">
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold text-sf-ink-muted">Capabilities</p>
        <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-sf-ink">
          Built for speed without sacrificing control.
        </h2>
      </div>

      {/* Asymmetric Bento grid — avoiding 3 identical cards */}
      <div className="grid gap-6 lg:grid-cols-3 items-stretch">
        <Card variant="accent" className="lg:col-span-2 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-2xl">Structured generation, never fragile code dumps</CardTitle>
            <CardDescription className="text-sf-accent-ink/85 text-base max-w-xl">
              Every prompt compiles into a validated JSON schema mapped to reusable React sections.
              Your layout stays predictable, safe, and easy to modify section by section.
            </CardDescription>
          </CardHeader>
          <div className="mt-6 grid gap-3 sm:grid-cols-3 border-t-2 border-sf-border pt-4 text-sm font-bold text-sf-accent-ink">
            <span>12 section types</span>
            <span>Zod validated output</span>
            <span>Zero arbitrary scripts</span>
          </div>
        </Card>

        <Card variant="lavender" className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Targeted AI edits</CardTitle>
            <CardDescription className="text-sf-lavender-ink/85">
              Update one headline, swap a background, or add an FAQ without rewriting unrelated
              sections of your site.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card variant="mint" className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Direct properties inspector</CardTitle>
            <CardDescription className="text-sf-mint-ink/85">
              Adjust alignment, typography, buttons, and spacing directly whenever you want exact
              manual control.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card variant="default" className="lg:col-span-2 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-2xl">Private accounts, saved versions, clean export</CardTitle>
            <CardDescription className="text-base max-w-xl">
              Row-level database access keeps every project scoped to its owner. Restore earlier
              iterations at any time and export clean source packages ready to host anywhere.
            </CardDescription>
          </CardHeader>
          <div className="mt-6 flex flex-wrap gap-6 border-t-2 border-sf-border pt-4 text-sm font-semibold text-sf-ink-muted">
            <span>Responsive desktop / tablet / mobile preview</span>
            <span>React + Tailwind output</span>
          </div>
        </Card>
      </div>
    </section>
  );
}
