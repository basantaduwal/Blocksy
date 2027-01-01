'use client';

import { useState } from 'react';
import { Globe } from 'lucide-react';
import { cn } from '@/src/lib/utils/cn';
import { isSafeThumbnailUrl } from '@/src/lib/validations/project';

export interface ProjectThumbnailProps {
  name: string;
  thumbnailUrl: string | null;
  aspectClassName?: string;
  className?: string;
}

const FALLBACK_SURFACES = [
  'bg-bs-accent/35',
  'bg-bs-mint/45',
  'bg-bs-lavender/45',
  'bg-bs-secondary/35',
] as const;

function pickSurfaceClass(name: string): string {
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) {
    sum += name.charCodeAt(i);
  }
  return FALLBACK_SURFACES[sum % FALLBACK_SURFACES.length] ?? FALLBACK_SURFACES[0];
}

export function ProjectThumbnail({
  name,
  thumbnailUrl,
  aspectClassName = 'aspect-[16/10]',
  className,
}: ProjectThumbnailProps) {
  const [failed, setFailed] = useState(false);
  const canRenderImage = Boolean(thumbnailUrl && isSafeThumbnailUrl(thumbnailUrl) && !failed);
  const fallbackSurface = pickSurfaceClass(name);

  if (canRenderImage && thumbnailUrl) {
    return (
      <div
        className={cn(
          'relative w-full overflow-hidden border-b-2 border-bs-border bg-bs-surface-muted',
          aspectClassName,
          className
        )}
      >
        <img
          src={thumbnailUrl}
          alt={`Preview thumbnail for ${name}`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative flex w-full flex-col justify-between overflow-hidden border-b-2 border-bs-border p-4',
        fallbackSurface,
        aspectClassName,
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 border border-bs-border bg-bs-surface" />
          <span className="h-2.5 w-2.5 border border-bs-border bg-bs-surface" />
          <span className="h-2.5 w-2.5 border border-bs-border bg-bs-surface" />
        </div>
        <Globe className="h-4 w-4 text-bs-ink/70" aria-hidden="true" />
      </div>

      <div className="space-y-2" aria-hidden="true">
        <div className="h-3 w-3/4 rounded-[2px] border border-bs-border/70 bg-bs-surface" />
        <div className="h-2 w-1/2 rounded-[2px] bg-bs-ink/20" />
        <div className="grid grid-cols-3 gap-1.5 pt-1">
          <div className="h-6 rounded-[2px] border border-bs-border/50 bg-bs-surface/80" />
          <div className="h-6 rounded-[2px] border border-bs-border/50 bg-bs-surface/80" />
          <div className="h-6 rounded-[2px] border border-bs-border/50 bg-bs-surface/80" />
        </div>
      </div>
    </div>
  );
}
