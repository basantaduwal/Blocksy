'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Eye,
  History,
  Layers,
  Loader2,
  Monitor,
  Smartphone,
  Sparkles,
  Tablet,
} from 'lucide-react';
import { Alert, Badge, Button, Card, Select, Textarea, ThemeToggle } from '@/src/components/ui';
import { useAuth } from '@/src/components/auth/auth-provider';
import {
  WebsiteRenderer,
  type PreviewViewport,
} from '@/src/components/website-renderer/website-renderer';
import { formatSectionTypeLabel } from '@/src/components/website-renderer/utils';
import { useThemeSync } from '@/src/hooks/use-theme';
import { SAMPLE_PREVIEW_WEBSITE } from '@/src/lib/ai/sample-schema';
import { STARTER_GENERATION_PROMPTS, WEBSITE_STYLE_PRESETS } from '@/src/lib/ai/schema';
import {
  generateWebsiteApi,
  getProjectWorkspaceApi,
  type GenerationSummaryRow,
} from '@/src/lib/projects/generator-api';
import { formatRelativeDate } from '@/src/lib/utils/format';
import { formatProjectStatusLabel, SAMPLE_PREVIEW_PROJECTS } from '@/src/lib/utils/projects';
import { projectIdSchema } from '@/src/lib/validations/project';
import { promptInputSchema } from '@/src/lib/validations/website';
import type { ProjectRow, WebsiteVersionRow } from '@/src/types/database';
import type { WebsiteSchema, WebsiteThemeStyle } from '@/src/types/website';

type StageTab = 'preview' | 'structure' | 'json';

const STYLE_OPTIONS = [
  { value: '', label: 'Auto (match my brand)' },
  ...WEBSITE_STYLE_PRESETS.map((preset) => ({
    value: preset.id,
    label: `${preset.label} — ${preset.description}`,
  })),
];

const GENERATION_STEPS = [
  'Sending brief to Gemini…',
  'Drafting sections & theme palette…',
  'Validating structured JSON…',
  'Saving immutable version…',
];

export function ProjectGeneratorWorkspace() {
  useThemeSync();
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const { session, isConfigured, isLoading: authLoading } = useAuth();
  const isPreview = !isConfigured && searchParams.get('preview') === '1';
  const initialPromptParam = searchParams.get('prompt') ?? '';

  const rawId = typeof params?.id === 'string' ? params.id : '';
  const validId = projectIdSchema.safeParse(rawId).success;

  const [project, setProject] = useState<ProjectRow | null>(null);
  const [versions, setVersions] = useState<WebsiteVersionRow[]>([]);
  const [generations, setGenerations] = useState<GenerationSummaryRow[]>([]);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Prompt Studio state
  const [prompt, setPrompt] = useState(initialPromptParam.slice(0, 2000));
  const [preferredStyle, setPreferredStyle] = useState<WebsiteThemeStyle | ''>('');
  const [promptError, setPromptError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [genStepIndex, setGenStepIndex] = useState(0);
  const [genError, setGenError] = useState<string | null>(null);
  const [genSummary, setGenSummary] = useState<string | null>(null);

  // Preview Stage state
  const [stageTab, setStageTab] = useState<StageTab>('preview');
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [copiedJson, setCopiedJson] = useState(false);

  useEffect(() => {
    if (!generating) {
      setGenStepIndex(0);
      return;
    }
    const timer = window.setInterval(() => {
      setGenStepIndex((prev) => (prev < GENERATION_STEPS.length - 1 ? prev + 1 : prev));
    }, 2200);
    return () => window.clearInterval(timer);
  }, [generating]);

  useEffect(() => {
    if (authLoading) return;

    if (!validId) {
      setLoadError('This project link is not valid.');
      setLoading(false);
      return;
    }

    if (isPreview) {
      const sample = SAMPLE_PREVIEW_PROJECTS.find((item) => item.id === rawId) ?? null;
      const fallbackName = searchParams.get('name')?.slice(0, 120) || 'Northwind Roasters';
      const nowIso = new Date().toISOString();
      const previewVersionId = '00000000-0000-4000-8000-000000000101';

      setProject(
        sample ?? {
          id: rawId,
          user_id: 'preview',
          name: fallbackName,
          description: 'Local preview workspace displaying the isolated Website Renderer.',
          status: 'draft',
          thumbnail_url: null,
          current_version_id: previewVersionId,
          created_at: nowIso,
          updated_at: nowIso,
        }
      );
      setVersions([
        {
          id: previewVersionId,
          project_id: rawId,
          version_number: 1,
          website_schema: SAMPLE_PREVIEW_WEBSITE,
          created_at: nowIso,
        },
      ]);
      setGenerations([
        {
          id: '00000000-0000-4000-8000-000000000201',
          project_id: rawId,
          user_id: 'preview',
          prompt: STARTER_GENERATION_PROMPTS[0].prompt,
          status: 'succeeded',
          error_message: null,
          created_at: nowIso,
        },
      ]);
      setSelectedVersionId(previewVersionId);
      setPrompt((prev) => prev || STARTER_GENERATION_PROMPTS[0].prompt);
      setLoading(false);
      return;
    }

    if (!isConfigured || !session?.access_token) {
      setLoadError('Sign in to open this project.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    getProjectWorkspaceApi(session.access_token, rawId)
      .then((payload) => {
        if (cancelled) return;
        setProject(payload.project);
        setVersions(payload.versions);
        setGenerations(payload.generations);
        const preferred =
          payload.versions.find((v) => v.id === payload.project.current_version_id)?.id ??
          payload.versions[0]?.id ??
          null;
        setSelectedVersionId(preferred);
        if (!initialPromptParam && payload.project.description && payload.versions.length === 0) {
          setPrompt(payload.project.description.slice(0, 2000));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load project workspace.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, validId, isPreview, isConfigured, session?.access_token, rawId, searchParams, initialPromptParam]);

  const activeVersion = useMemo(
    () => versions.find((v) => v.id === selectedVersionId) ?? versions[0] ?? null,
    [versions, selectedVersionId]
  );

  const activeSchema: WebsiteSchema | null = activeVersion?.website_schema ?? null;

  const formattedJson = useMemo(
    () => (activeSchema ? JSON.stringify(activeSchema, null, 2) : ''),
    [activeSchema]
  );

  const handleGenerate = async (event: FormEvent) => {
    event.preventDefault();
    setGenError(null);
    setGenSummary(null);

    const parsedPrompt = promptInputSchema.safeParse(prompt);
    if (!parsedPrompt.success) {
      setPromptError(parsedPrompt.error.issues[0]?.message ?? 'Describe your website first.');
      return;
    }
    setPromptError(null);

    if (isPreview) {
      setGenError(
        'Live Gemini generation requires a signed-in Supabase session so generated versions can be saved privately.'
      );
      return;
    }

    if (!session?.access_token || !project) {
      setGenError('Your session expired. Please sign in again.');
      return;
    }

    setGenerating(true);
    try {
      const result = await generateWebsiteApi(session.access_token, project.id, {
        prompt: parsedPrompt.data,
        preferredStyle: preferredStyle || undefined,
      });

      setVersions((prev) => [result.version, ...prev]);
      setGenerations((prev) => [
        {
          id: result.generation.id,
          project_id: result.generation.project_id,
          user_id: result.generation.user_id,
          prompt: result.generation.prompt,
          status: result.generation.status,
          error_message: result.generation.error_message,
          created_at: result.generation.created_at,
        },
        ...prev,
      ]);
      setProject((prev) =>
        prev ? { ...prev, current_version_id: result.version.id, updated_at: result.version.created_at } : prev
      );
      setSelectedVersionId(result.version.id);
      setGenSummary(result.summary);
      setStageTab('preview');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Unable to generate website right now.');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyJson = async () => {
    if (!formattedJson) return;
    try {
      await navigator.clipboard.writeText(formattedJson);
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      // Clipboard API may be blocked inside restricted iframes.
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-sf-canvas text-sf-ink flex flex-col">
        <header className="w-full border-b-2 border-sf-border bg-sf-surface">
          <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sf-ink-muted hover:text-sf-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Dashboard
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center p-6">
          <Card className="w-full max-w-md text-center" padding="lg">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-sf-ink" aria-hidden="true" />
            <p className="mt-3 font-display text-lg font-bold text-sf-ink">Loading workspace…</p>
          </Card>
        </main>
      </div>
    );
  }

  if (loadError || !project) {
    return (
      <div className="min-h-screen bg-sf-canvas text-sf-ink flex flex-col">
        <header className="w-full border-b-2 border-sf-border bg-sf-surface">
          <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sf-ink-muted hover:text-sf-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Dashboard
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-12 sm:px-6">
          <Card className="w-full sf-border-thick sf-shadow-lg" padding="lg">
            <Alert variant="danger" title={loadError ?? 'Project not found.'} />
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/dashboard">
                <Button variant="primary">Back to Dashboard</Button>
              </Link>
              <Link href="/login">
                <Button variant="surface">Log In</Button>
              </Link>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sf-canvas text-sf-ink flex flex-col">
      {/* Studio Top Bar */}
      <header className="sticky top-0 z-30 w-full border-b-2 border-sf-border bg-sf-surface">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sf-ink-muted hover:text-sf-ink whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <span aria-hidden="true" className="text-sf-ink-muted">
              /
            </span>
            <h1 className="truncate font-display text-sm sm:text-base font-extrabold text-sf-ink">
              {project.name}
            </h1>
            <Badge variant="neutral" className="hidden sm:inline-flex shrink-0">
              {formatProjectStatusLabel(project.status)}
            </Badge>
            {activeVersion ? (
              <Badge variant="accent" className="shrink-0 font-mono tabular-nums">
                v{activeVersion.version_number}
              </Badge>
            ) : null}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeSchema ? (
              <span className="hidden md:inline text-xs font-mono text-sf-ink-muted tabular-nums">
                {activeSchema.sections.length} sections
              </span>
            ) : null}
            <ThemeToggle />
          </div>
        </div>
      </header>

      {isPreview ? (
        <div className="border-b-2 border-sf-border bg-sf-warning-surface px-4 py-2 text-center text-xs font-semibold text-sf-warning-ink sm:px-6">
          Local preview mode — showing a sample rendered website. Sign in with Supabase connected to run live Gemini generation and save versions.
        </div>
      ) : null}

      {/* Main Split Generator Workspace */}
      <main className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 lg:grid-cols-[390px_1fr]">
        {/* Left Column: AI Prompt Studio & History */}
        <aside className="border-b-2 border-sf-border bg-sf-surface lg:border-b-0 lg:border-r-2 flex flex-col">
          <form onSubmit={handleGenerate} noValidate className="p-5 space-y-4 border-b-2 border-sf-border">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-[4px] sf-border bg-sf-accent">
                  <Sparkles className="h-4 w-4 text-sf-accent-ink" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-base font-extrabold text-sf-ink leading-tight">
                    AI Website Generator
                  </h2>
                  <p className="text-xs text-sf-ink-muted">Structured JSON via Gemini</p>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="website-prompt" className="text-sm font-bold text-sf-ink">
                  Describe your website
                </label>
                <span className="font-mono text-[11px] tabular-nums text-sf-ink-muted">
                  {prompt.trim().length}/2000
                </span>
              </div>
              <Textarea
                id="website-prompt"
                rows={5}
                maxLength={2000}
                placeholder="Describe the business, target audience, sections you need, tone, and call to action…"
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  if (promptError) setPromptError(null);
                }}
                error={promptError ?? undefined}
                disabled={generating}
              />
            </div>

            <Select
              id="preferred-style"
              label="Visual direction"
              options={STYLE_OPTIONS}
              value={preferredStyle}
              onChange={(e) => setPreferredStyle(e.target.value as WebsiteThemeStyle | '')}
              disabled={generating}
            />

            {/* Quick Starter Prompts */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-sf-ink-muted">Starter briefs</p>
              <div className="grid grid-cols-2 gap-2">
                {STARTER_GENERATION_PROMPTS.map((starter) => (
                  <button
                    key={starter.label}
                    type="button"
                    disabled={generating}
                    onClick={() => {
                      setPrompt(starter.prompt);
                      setPreferredStyle(starter.style);
                      setPromptError(null);
                    }}
                    className="cursor-pointer rounded-[4px] border-2 border-sf-border bg-sf-canvas px-2.5 py-1.5 text-left text-xs font-bold text-sf-ink transition-colors hover:bg-sf-surface-muted disabled:cursor-not-allowed disabled:opacity-50 truncate"
                  >
                    {starter.label}
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              isLoading={generating}
              loadingLabel={GENERATION_STEPS[genStepIndex]}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {versions.length > 0 ? 'Generate New Version' : 'Generate Website'}
            </Button>

            {genError ? (
              <Alert variant="danger" title="Generation failed">
                {genError}
              </Alert>
            ) : null}

            {genSummary ? (
              <Alert variant="success" title="Website ready">
                {genSummary}
              </Alert>
            ) : null}
          </form>

          {/* Saved Version History */}
          <div className="flex-1 p-5 space-y-3 overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sf-ink-muted">
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                Versions
              </h3>
              <span className="font-mono text-xs tabular-nums text-sf-ink-muted">
                {versions.length}
              </span>
            </div>

            {versions.length === 0 ? (
              <p className="text-xs leading-relaxed text-sf-ink-muted">
                No versions generated yet. Each successful generation saves a new immutable snapshot here.
              </p>
            ) : (
              <ul className="space-y-2">
                {versions.map((version) => {
                  const selected = version.id === activeVersion?.id;
                  return (
                    <li key={version.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedVersionId(version.id);
                          setStageTab('preview');
                        }}
                        aria-pressed={selected}
                        className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-[4px] border-2 px-3 py-2.5 text-left transition-colors ${
                          selected
                            ? 'border-sf-border bg-sf-accent text-sf-accent-ink sf-shadow-sm'
                            : 'border-sf-border bg-sf-canvas text-sf-ink hover:bg-sf-surface-muted'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold truncate">
                            v{version.version_number} · {version.website_schema.site.name}
                          </p>
                          <p className="mt-0.5 text-[11px] opacity-80 truncate">
                            {version.website_schema.theme.style} · {version.website_schema.sections.length} sections
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums opacity-75">
                          {formatRelativeDate(version.created_at)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {generations.some((g) => g.status === 'failed') ? (
              <div className="pt-3 border-t-2 border-sf-border/30 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-sf-ink-muted">
                  Recent Failed Attempts
                </p>
                {generations
                  .filter((g) => g.status === 'failed')
                  .slice(0, 3)
                  .map((failed) => (
                    <div
                      key={failed.id}
                      className="rounded-[4px] border-2 border-sf-border bg-sf-danger-surface px-3 py-2 text-xs text-sf-danger-ink"
                    >
                      <p className="font-semibold line-clamp-1">{failed.prompt}</p>
                      <p className="mt-0.5 opacity-85 line-clamp-2">
                        {failed.error_message || 'Generation failed.'}
                      </p>
                    </div>
                  ))}
              </div>
            ) : null}
          </div>
        </aside>

        {/* Right Column: Preview / Structure / JSON Stage */}
        <section className="flex min-w-0 flex-col bg-sf-surface-muted">
          {/* Stage Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-sf-border bg-sf-surface px-4 py-2.5 sm:px-6">
            <div role="tablist" aria-label="Workspace view" className="inline-flex items-center gap-1.5">
              {(
                [
                  { id: 'preview', label: 'Preview', Icon: Eye },
                  { id: 'structure', label: 'Structure', Icon: Layers },
                  { id: 'json', label: 'JSON', Icon: Code2 },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = stageTab === id;
                return (
                  <button
                    key={id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setStageTab(id)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border-2 px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-sf-border bg-sf-ink text-sf-canvas'
                        : 'border-sf-border bg-sf-canvas text-sf-ink hover:bg-sf-surface-muted'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {stageTab === 'preview' && activeSchema ? (
                <div
                  role="group"
                  aria-label="Preview viewport size"
                  className="inline-flex rounded-[4px] sf-border bg-sf-canvas p-0.5"
                >
                  {(
                    [
                      { id: 'desktop', label: 'Desktop preview', Icon: Monitor },
                      { id: 'tablet', label: 'Tablet preview', Icon: Tablet },
                      { id: 'mobile', label: 'Mobile preview', Icon: Smartphone },
                    ] as const
                  ).map(({ id, label, Icon }) => {
                    const active = viewport === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setViewport(id)}
                        aria-pressed={active}
                        aria-label={label}
                        className={`inline-flex h-7 w-8 cursor-pointer items-center justify-center rounded-[2px] transition-colors ${
                          active
                            ? 'bg-sf-ink text-sf-canvas'
                            : 'text-sf-ink-muted hover:text-sf-ink'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {stageTab === 'json' && activeSchema ? (
                <Button variant="surface" size="sm" onClick={handleCopyJson}>
                  {copiedJson ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy JSON
                    </>
                  )}
                </Button>
              ) : null}
            </div>
          </div>

          {/* Stage Content */}
          <div className="flex-1 overflow-auto p-4 sm:p-6">
            {generating ? (
              <div className="flex h-full min-h-[420px] items-center justify-center">
                <Card className="w-full max-w-md sf-border-thick sf-shadow-lg text-center" padding="lg">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[4px] sf-border bg-sf-accent">
                    <Loader2 className="h-6 w-6 animate-spin text-sf-accent-ink" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 font-display text-xl font-extrabold text-sf-ink">
                    {GENERATION_STEPS[genStepIndex]}
                  </h2>
                  <p className="mt-2 text-sm text-sf-ink-muted">
                    Building your site layout, copy, and isolated visual theme. This usually takes a few seconds.
                  </p>
                </Card>
              </div>
            ) : !activeSchema ? (
              <div className="flex h-full min-h-[420px] items-center justify-center">
                <Card className="w-full max-w-lg sf-border-thick sf-shadow-lg text-center" padding="lg">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[4px] sf-border bg-sf-accent">
                    <Sparkles className="h-6 w-6 text-sf-accent-ink" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-extrabold text-sf-ink">
                    Ready to generate your website
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-sf-ink-muted">
                    Write a brief in the prompt panel or pick a starter template to generate a complete, validated multi-section website preview.
                  </p>
                </Card>
              </div>
            ) : stageTab === 'preview' ? (
              <div className="mx-auto">
                <div className="rounded-[4px] sf-border sf-shadow-md overflow-hidden bg-white">
                  {/* Minimal neutral browser chrome framing the isolated generated site */}
                  <div className="flex items-center justify-between gap-3 border-b-2 border-sf-border bg-sf-surface px-4 py-2 text-xs text-sf-ink-muted">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full border border-sf-border bg-sf-secondary" />
                      <span className="h-2.5 w-2.5 rounded-full border border-sf-border bg-sf-accent" />
                      <span className="h-2.5 w-2.5 rounded-full border border-sf-border bg-sf-mint" />
                    </div>
                    <span className="font-mono truncate">
                      {activeSchema.site.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.blocksy.site
                    </span>
                    <span className="shrink-0 font-mono uppercase">{viewport}</span>
                  </div>
                  <div className="overflow-x-auto bg-neutral-100">
                    <WebsiteRenderer schema={activeSchema} viewport={viewport} />
                  </div>
                </div>
              </div>
            ) : stageTab === 'structure' ? (
              <div className="mx-auto max-w-3xl space-y-4">
                <Card padding="md" className="sf-shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-sf-ink-muted">
                        Site Theme
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-extrabold text-sf-ink">
                        {activeSchema.site.name}
                      </h2>
                      <p className="mt-1 text-sm text-sf-ink-muted">
                        {activeSchema.site.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {[
                        { label: 'Primary', hex: activeSchema.theme.primaryColor },
                        { label: 'Background', hex: activeSchema.theme.backgroundColor },
                        { label: 'Text', hex: activeSchema.theme.textColor },
                      ].map((swatch) => (
                        <div key={swatch.label} className="text-center">
                          <div
                            style={{ backgroundColor: swatch.hex }}
                            className="h-8 w-8 rounded-[4px] sf-border"
                            title={`${swatch.label}: ${swatch.hex}`}
                          />
                          <span className="mt-1 block font-mono text-[10px] text-sf-ink-muted">
                            {swatch.hex}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>

                <div className="space-y-2.5">
                  {activeSchema.sections.map((section, idx) => (
                    <Card key={section.id} padding="sm" className="flex items-center justify-between gap-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] sf-border bg-sf-surface-muted font-mono text-xs font-bold tabular-nums">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-sf-ink truncate">
                            {section.content.heading || formatSectionTypeLabel(section.type)}
                          </p>
                          <p className="font-mono text-[11px] text-sf-ink-muted truncate">
                            {section.type} · #{section.id} · {section.layout}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-sf-ink-muted tabular-nums">
                        {section.content.items?.length
                          ? `${section.content.items.length} items`
                          : section.content.button
                            ? '1 CTA'
                            : 'content'}
                      </span>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-4xl">
                <Card padding="none" className="overflow-hidden sf-shadow-md">
                  <div className="flex items-center justify-between border-b-2 border-sf-border bg-sf-surface-muted px-4 py-2 text-xs font-mono font-bold text-sf-ink">
                    <span>website-schema.json</span>
                    <span>v{activeSchema.schemaVersion}</span>
                  </div>
                  <pre className="max-h-[70vh] overflow-auto bg-[#171717] p-5 font-mono text-xs leading-relaxed text-[#fdfbf6]">
                    <code>{formattedJson}</code>
                  </pre>
                </Card>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
