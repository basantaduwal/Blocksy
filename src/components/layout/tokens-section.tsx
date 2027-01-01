'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { BlocksyLogo, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui';

const surfaceTokens = [
  { name: 'Warm White', cssVar: '--bs-canvas', hex: '#FDFBF6', swatchClass: 'bg-[#FDFBF6]', role: 'Primary app background' },
  { name: 'Pure White', cssVar: '--bs-surface', hex: '#FFFFFF', swatchClass: 'bg-[#FFFFFF]', role: 'Inputs, panels & cards' },
  { name: 'Near Black', cssVar: '--bs-ink', hex: '#171717', swatchClass: 'bg-[#171717]', role: 'Text, borders & shadows' },
  { name: 'Electric Yellow', cssVar: '--bs-accent', hex: '#FFE66D', swatchClass: 'bg-[#FFE66D]', role: 'Default primary accent' },
  { name: 'Coral', cssVar: '--bs-secondary', hex: '#FF8A5B', swatchClass: 'bg-[#FF8A5B]', role: 'Secondary accent & cards' },
  { name: 'Mint', cssVar: '--bs-mint', hex: '#A8E6CF', swatchClass: 'bg-[#A8E6CF]', role: 'Secondary accent & verified' },
  { name: 'Lavender', cssVar: '--bs-lavender', hex: '#B8A1FF', swatchClass: 'bg-[#B8A1FF]', role: 'Secondary accent & featured' },
];

const liveSemanticTokens = [
  { label: 'Canvas', cssVar: '--bs-canvas', swatchClass: 'bg-bs-canvas' },
  { label: 'Surface', cssVar: '--bs-surface', swatchClass: 'bg-bs-surface' },
  { label: 'Ink / Border', cssVar: '--bs-ink', swatchClass: 'bg-bs-ink' },
  { label: 'Active Accent', cssVar: '--bs-accent', swatchClass: 'bg-bs-accent' },
];

const shadowTokens = [
  { label: 'Shadow sm', token: '2px 2px 0 0', className: 'bs-shadow-sm' },
  { label: 'Shadow md', token: '4px 4px 0 0', className: 'bs-shadow-md' },
  { label: 'Shadow lg', token: '6px 6px 0 0', className: 'bs-shadow-lg' },
];

const radiusTokens = [
  { label: 'Small', value: '2px', className: 'rounded-[2px]' },
  { label: 'Medium', value: '4px', className: 'rounded-[4px]' },
  { label: 'Large', value: '6px', className: 'rounded-[6px]' },
];

export function TokensSection() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => {
        setCopiedHex((current) => (current === hex ? null : current));
      }, 1500);
    } catch {
      // Ignore clipboard failures in restricted contexts.
    }
  };

  return (
    <section id="tokens" className="scroll-mt-24 py-12 border-b-2 border-bs-border">
      <div className="mb-8">
        <p className="text-sm font-semibold text-bs-ink-muted">01. Design Tokens</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-bs-ink">
          Official Blocksy Palette
        </h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-bs-ink-muted">
          Core brand colors stay fixed below — click any swatch to copy its hex code. Generated user
          websites never inherit these editor tokens.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {surfaceTokens.map((token, index) => {
          const isCopied = copiedHex === token.hex;
          return (
            <Card
              key={token.name}
              variant="flat"
              padding="sm"
              className={index === 0 ? 'sm:col-span-2 lg:col-span-2' : undefined}
            >
              <button
                type="button"
                onClick={() => void handleCopyHex(token.hex)}
                aria-label={`Copy ${token.name} hex code ${token.hex}`}
                className={`group relative flex h-20 w-full cursor-pointer items-end justify-end rounded-[2px] bs-border p-2 transition-opacity hover:opacity-95 ${token.swatchClass}`}
              >
                <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#171717] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#171717] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {isCopied ? (
                    <>
                      <Check className="h-3 w-3" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      Copy
                    </>
                  )}
                </span>
              </button>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="font-display text-base font-bold text-bs-ink">{token.name}</span>
                <span className="font-mono text-xs font-medium text-bs-ink-muted">
                  {isCopied ? 'Copied!' : token.hex}
                </span>
              </div>
              <div className="mt-0.5 flex items-baseline justify-between gap-2">
                <span className="text-xs text-bs-ink-muted">{token.role}</span>
                <span className="font-mono text-xs text-bs-ink-subtle">{token.cssVar}</span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Live Semantic Preview */}
      <Card variant="muted" padding="sm" className="mt-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="font-display text-sm font-bold text-bs-ink">Active theme preview</p>
            <p className="text-xs text-bs-ink-muted">
              Live CSS variables reflecting your current light/dark mode and accent selection.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {liveSemanticTokens.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2.5 rounded-[4px] bs-border bg-bs-surface px-3 py-2"
              >
                <span
                  className={`h-5 w-5 shrink-0 rounded-[2px] border-2 border-bs-border ${item.swatchClass}`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-bs-ink leading-tight truncate">{item.label}</p>
                  <p className="font-mono text-[10px] text-bs-ink-muted truncate">{item.cssVar}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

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
            <div className="border-b-2 border-bs-border pb-3">
              <p className="font-display text-3xl font-extrabold leading-tight text-bs-ink">
                Display Heading
              </p>
              <p className="mt-1 font-mono text-xs text-bs-ink-muted">
                Bricolage Grotesque · 800 · -0.025em
              </p>
            </div>
            <div className="border-b-2 border-bs-border pb-3">
              <p className="text-base leading-relaxed text-bs-ink">
                Clean, high-contrast body text engineered for editor controls and long-form prompts.
              </p>
              <p className="mt-1 font-mono text-xs text-bs-ink-muted">DM Sans · 400 / 600 · 16px</p>
            </div>
            <div>
              <p className="font-mono text-sm font-medium tabular-nums text-bs-ink">
                Schema v1.0 · 12 section types · 4 tables
              </p>
              <p className="mt-1 font-mono text-xs text-bs-ink-muted">
                JetBrains Mono · tabular-nums
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Elevation &amp; Radius</CardTitle>
            <CardDescription>
              Zero-blur directional shadows paired with crisp 2px borders and tight corner radii.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              {shadowTokens.map((item) => (
                <div
                  key={item.label}
                  className={`rounded-[4px] bs-border bg-bs-surface-muted p-4 ${item.className}`}
                >
                  <p className="font-display text-sm font-bold text-bs-ink">{item.label}</p>
                  <p className="mt-1 font-mono text-xs tabular-nums text-bs-ink-muted">
                    {item.token}
                  </p>
                </div>
              ))}
            </div>
            <div className="grid gap-4 sm:grid-cols-3 border-t-2 border-bs-border pt-5">
              {radiusTokens.map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center justify-between bs-border bg-bs-canvas px-3.5 py-2.5 ${item.className}`}
                >
                  <span className="text-xs font-bold text-bs-ink">{item.label}</span>
                  <span className="font-mono text-xs text-bs-ink-muted">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Brand Mark Sizes */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Brand Mark</CardTitle>
          <CardDescription>
            Vector SVG logo mark adapting cleanly across light and dark studio headers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-8 border-t-2 border-bs-border pt-5">
            <div className="space-y-2">
              <BlocksyLogo size="sm" />
              <p className="font-mono text-xs text-bs-ink-muted">size=&quot;sm&quot;</p>
            </div>
            <div className="space-y-2">
              <BlocksyLogo size="md" />
              <p className="font-mono text-xs text-bs-ink-muted">size=&quot;md&quot;</p>
            </div>
            <div className="space-y-2">
              <BlocksyLogo size="lg" />
              <p className="font-mono text-xs text-bs-ink-muted">size=&quot;lg&quot;</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
