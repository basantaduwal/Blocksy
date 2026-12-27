import { Card } from '@/src/components/ui';

const steps = [
  {
    number: '01',
    title: 'Describe your idea',
    description:
      'Enter a plain-language prompt describing your audience, sections, tone, and goals. No wireframes or code required.',
    blockClass: 'bg-sf-accent',
  },
  {
    number: '02',
    title: 'Refine visually or via chat',
    description:
      'Switch between conversational edits and direct property controls to tune headings, layouts, spacing, and imagery.',
    blockClass: 'bg-sf-secondary',
  },
  {
    number: '03',
    title: 'Save versions and export',
    description:
      'Keep snapshots as your site evolves, preview cleanly on desktop and mobile, and export structured React source code.',
    blockClass: 'bg-sf-mint',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-12 sm:py-16 border-b-2 border-sf-border">
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold text-sf-ink-muted">How it works</p>
        <h2 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-sf-ink">
          Three clear steps from concept to launch.
        </h2>
      </div>

      <div className="grid gap-6 md:grid-cols-3 items-stretch">
        {steps.map((step) => (
          <Card key={step.number} variant="default" className="flex flex-col justify-between">
            <div>
              <div
                className={`inline-flex h-12 w-12 items-center justify-center rounded-[4px] sf-border font-display text-lg font-extrabold text-sf-ink ${step.blockClass}`}
              >
                {step.number}
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-sf-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-sf-ink-muted">{step.description}</p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
