import { Suspense } from 'react';
import { ProjectHandoffClient } from '@/src/components/dashboard/project-handoff';

export default function ProjectDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-sf-canvas text-sf-ink">
          <p className="font-display text-lg font-bold">Loading project…</p>
        </div>
      }
    >
      <ProjectHandoffClient />
    </Suspense>
  );
}
