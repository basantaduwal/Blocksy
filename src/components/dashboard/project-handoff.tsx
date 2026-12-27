'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { ArrowLeft, Layers } from 'lucide-react';
import { Alert, Button, Card, ThemeToggle } from '@/src/components/ui';
import { useAuth } from '@/src/components/auth/auth-provider';
import { useThemeSync } from '@/src/hooks/use-theme';
import { getProjectApi } from '@/src/lib/projects/api';
import { formatRelativeDate } from '@/src/lib/utils/format';
import { formatProjectStatusLabel, SAMPLE_PREVIEW_PROJECTS } from '@/src/lib/utils/projects';
import { projectIdSchema } from '@/src/lib/validations/project';
import type { ProjectRow } from '@/src/types/database';

export function ProjectHandoffClient() {
  useThemeSync();
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const { session, isConfigured, isLoading: authLoading } = useAuth();
  const isPreview = !isConfigured && searchParams.get('preview') === '1';

  const rawId = typeof params?.id === 'string' ? params.id : '';
  const validId = projectIdSchema.safeParse(rawId).success;

  const [project, setProject] = useState<ProjectRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!validId) {
      setError('This project link is not valid.');
      setLoading(false);
      return;
    }

    if (isPreview) {
      const sample = SAMPLE_PREVIEW_PROJECTS.find((item) => item.id === rawId) ?? null;
      const fallbackName = searchParams.get('name')?.slice(0, 120) || 'Preview Project';
      setProject(
        sample ?? {
          id: rawId,
          user_id: 'preview',
          name: fallbackName,
          description: 'Local preview project created in this browser session.',
          status: 'draft',
          thumbnail_url: null,
          current_version_id: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      );
      setLoading(false);
      return;
    }

    if (!isConfigured || !session?.access_token) {
      setError('Sign in to open this project.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    getProjectApi(session.access_token, rawId)
      .then((item) => {
        if (!cancelled) setProject(item);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to load project.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, validId, isPreview, isConfigured, session?.access_token, rawId, searchParams]);

  return (
    <div className="min-h-screen bg-sf-canvas text-sf-ink flex flex-col">
      <header className="w-full border-b-2 border-sf-border bg-sf-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sf-ink-muted hover:text-sf-ink whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Dashboard
            </Link>
            <span aria-hidden="true" className="text-sf-ink-muted">
              /
            </span>
            <span className="truncate font-display text-sm font-bold text-sf-ink">
              {project?.name ?? 'Project'}
            </span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-12 sm:px-6">
        {loading ? (
          <Card className="w-full text-center" padding="lg">
            <p className="font-display text-lg font-bold text-sf-ink">Loading project…</p>
          </Card>
        ) : error || !project ? (
          <Card className="w-full sf-border-thick sf-shadow-lg" padding="lg">
            <Alert variant="danger" title={error ?? 'Project not found.'} />
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/dashboard">
                <Button variant="primary">Back to Dashboard</Button>
              </Link>
              <Link href="/login">
                <Button variant="surface">Log In</Button>
              </Link>
            </div>
          </Card>
        ) : (
          <Card className="w-full sf-border-thick sf-shadow-lg" padding="lg">
            <div className="flex h-12 w-12 items-center justify-center rounded-[4px] sf-border bg-sf-accent">
              <Layers className="h-6 w-6 text-sf-accent-ink" aria-hidden="true" />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-medium text-sf-ink-muted">
              <span>{formatProjectStatusLabel(project.status)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Updated {formatRelativeDate(project.updated_at)}
              </span>
              {isPreview ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Local preview</span>
                </>
              ) : null}
            </div>

            <h1 className="mt-2 font-display text-3xl font-extrabold text-sf-ink">
              {project.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-sf-ink-muted">
              {project.description || 'No project description added yet.'}
            </p>

            <div className="mt-6">
              <Alert variant="info" title="Visual editor & AI generation connect next">
                Your project record is ready. The structured Gemini AI website generator (Phase 4)
                and three-panel visual editor (Phase 5) open directly inside this workspace.
              </Alert>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/dashboard">
                <Button variant="primary">Back to Projects</Button>
              </Link>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
