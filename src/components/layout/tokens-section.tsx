'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui';

const surfaceTokens = [
  { name: 'Warm White', cssVar: '--sf-canvas', hex: '#FDFBF6', swatchClass: 'bg-sf-canvas', role: 'Primary app background' },
  { name: 'Pure White', cssVar: '--sf-surface', hex: '#FFFFFF', swatchClass: 'bg-sf-surface', role: 'Inputs, panels & cards' },
  { name: 'Near Black', cssVar: '--sf-ink', hex: '#171717', swatchClass: 'bg-sf-ink', role: 'Text, borders & shadows' },
  { name: 'Electric Yellow', cssVar: '--sf-accent', hex: '#FFE66D', swatchClass: 'bg-sf-accent', role: 'Primary actions & highlights' },
  { name: 'Coral', cssVar: '--sf-secondary', hex: '#FF8A5B', swatchClass: 'bg-sf-secondary', role: 'Secondary accent & cards' },
  { name: 'Mint', cssVar: '--sf-mint', hex: '#A8E6CF', swatchClass: 'bg-sf-mint', role: 'Secondary accent & verified' },
  { name: 'Lavender', cssVar: '--sf-lavender', hex: '#B8A1FF', swatchClass: 'bg-sf-lavender', role: 'Secondary accent & featured' },
];

const shadowTokens = [
  { label: 'Shadow sm', token: '2px 2px 0 0', className: 'sf-shadow-sm' },
  { label: 'Shadow md', token: '4px 4px 0 0', className: 'sf-shadow-md' },
  { label: 'Shadow lg', token: '6px 6px 0 0', className: 'sf-shadow-lg' },
];

export function TokensSection() {
  return (
    <section id="tokens" className="scroll-mt-24 py-12 border-b-2 border-sf-border">
      <div className="mb-8">
        <p className="text-sm font-semibold text-sf-ink-muted">01. Design Tokens</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-sf-ink">
          Official Blocksy Palette
        </h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-sf-ink-muted">
          All surfaces, borders, hard offset shadows, and accent colors flow from CSS custom
          properties. Generated user websites stay completely isolated from these editor tokens.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {surfaceTokens.map((token, index) => (
          <Card
            key={token.cssVar}
            variant="flat"
            padding="sm"
            className={index === 0 ? 'sm:col-span-2 lg:col-span-2' : undefined}
          >
            <div
              className={`h-20 w-full rounded-[2px] sf-border ${token.swatchClass}`}
              aria-hidden="true"
            />
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-display text-base font-bold text-sf-ink">{token.name}</span>
              <span className="font-mono text-xs font-medium text-sf-ink-muted">{token.hex}</span>
            </div>
            <div className="mt-0.5 flex items-baseline justify-between gap-2">
              <span className="text-xs text-sf-ink-muted">{token.role}</span>
              <span className="font-mono text-xs text-sf-ink-subtle">{token.cssVar}</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2 items-stretch">
        <Card className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Typography Scale</CardTitle>
            <CardDescription>
              Bricolage Grotesque for display headings, DM Sans for body prose, and JetBrains Mono
              for schema JSON and tabular metrics.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-b-2 border-sf-border pb-3">
              <p className="font-display text-3xl font-extrabold leading-tight text-sf-ink">
                Display Heading
              </p>
              <p className="mt-1 font-mono text-xs text-sf-ink-muted">
                Bricolage Grotesque · 800 · -0.025em
              </p>
            </div>
            <div className="border-b-2 border-sf-border pb-3">
              <p className="text-base leading-relaxed text-sf-ink">
                Clean, high-contrast body text engineered for editor controls and long-form prompts.
              </p>
              <p className="mt-1 font-mono text-xs text-sf-ink-muted">DM Sans · 400 / 600 · 16px</p>
            </div>
            <div>
              <p className="font-mono text-sm font-medium tabular-nums text-sf-ink">
                Schema v1.0 · 12 section types · 4 tables
              </p>
              <p className="mt-1 font-mono text-xs text-sf-ink-muted">
                JetBrains Mono · tabular-nums
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Hard Offset Elevation</CardTitle>
            <CardDescription>
              Zero-blur directional shadows paired with crisp 2px borders define depth without
              glassmorphism or soft SaaS drop shadows.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              {shadowTokens.map((item) => (
                <div
                  key={item.label}
                  className={`rounded-[4px] sf-border bg-sf-surface-muted p-4 ${item.className}`}
                >
                  <p className="font-display text-sm font-bold text-sf-ink">{item.label}</p>
                  <p className="mt-1 font-mono text-xs tabular-nums text-sf-ink-muted">
                    {item.token}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
