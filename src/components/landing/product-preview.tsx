'use client';

import { useState } from 'react';
import { Monitor, Smartphone, Tablet } from 'lucide-react';
import { cn } from '@/src/lib/utils/cn';

type PreviewDevice = 'desktop' | 'tablet' | 'mobile';

const deviceConfig: { id: PreviewDevice; label: string; widthClass: string; Icon: typeof Monitor }[] = [
  { id: 'desktop', label: 'Desktop', widthClass: 'max-w-full', Icon: Monitor },
  { id: 'tablet', label: 'Tablet', widthClass: 'max-w-[680px]', Icon: Tablet },
  { id: 'mobile', label: 'Mobile', widthClass: 'max-w-[360px]', Icon: Smartphone },
];

export function ProductPreview() {
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const current = deviceConfig.find((item) => item.id === device) ?? deviceConfig[0];

  return (
    <section className="py-12 sm:py-16 border-b-2 border-bs-border">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-bs-ink-muted">Live preview example</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-bs-ink">
            Generated sites match your prompt, not our chrome.
          </h2>
        </div>

        <div
          role="group"
          aria-label="Preview viewport size"
          className="inline-flex items-center gap-1 rounded-[4px] bs-border bg-bs-surface p-1 bs-shadow-sm shrink-0 self-start"
        >
          {deviceConfig.map(({ id, label, Icon }) => {
            const active = device === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setDevice(id)}
                aria-pressed={active}
                className={cn(
                  'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-[2px] px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap',
                  active
                    ? 'bg-bs-ink text-bs-surface'
                    : 'text-bs-ink-muted hover:bg-bs-surface-muted hover:text-bs-ink'
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Outer Blocksy studio frame */}
      <div className="rounded-[4px] bs-border-thick bg-bs-surface-muted p-4 sm:p-6 bs-shadow-md">
        <div
          className={cn(
            'mx-auto overflow-hidden rounded-[4px] bs-border bg-[#FAF8F5] text-[#1C1B19] transition-[max-width] duration-200',
            current.widthClass
          )}
        >
          {/* Isolated sample site navigation — intentionally minimal editorial style */}
          <div className="flex items-center justify-between border-b border-[#E5E0D8] px-5 py-3.5">
            <span className="font-sans text-sm font-semibold tracking-tight text-[#1C1B19]">
              Nordic Frame
            </span>
            <div className="hidden sm:flex items-center gap-5 text-xs text-[#5E5A53]">
              <span>Work</span>
              <span>About</span>
              <span>Inquire</span>
            </div>
          </div>

          <div
            className={cn(
              'grid gap-6 p-6 sm:p-8 items-center',
              device === 'mobile' ? 'grid-cols-1' : 'md:grid-cols-12'
            )}
          >
            <div className={device === 'mobile' ? '' : 'md:col-span-5'}>
              <p className="text-xs font-medium text-[#706B62]">Architectural &amp; Editorial</p>
              <h3 className="mt-2 font-sans text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-[#1C1B19]">
                Spaces captured in natural light.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#5E5A53]">
                Quiet documentary studies of concrete, timber, and daylight for architects and
                publications across Northern Europe.
              </p>
              <div className="mt-5 inline-flex items-center border border-[#1C1B19] px-4 py-2 text-xs font-medium text-[#1C1B19]">
                View selected work
              </div>
            </div>

            <div className={device === 'mobile' ? '' : 'md:col-span-7'}>
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#DDD7CE]">
                <img
                  src="/images/example-portfolio.jpg"
                  alt="Minimal editorial photography gallery interior preview"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
