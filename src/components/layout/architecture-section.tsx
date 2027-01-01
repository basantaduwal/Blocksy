'use client';

import { useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Tabs,
  Textarea,
} from '@/src/components/ui';
import { getSupabaseClientEnvStatus } from '@/src/lib/supabase';
import { validateWebsitePayload } from '@/src/lib/validations/website';
import { useUIStore } from '@/src/stores/ui-store';

const VALID_SAMPLE_JSON = JSON.stringify(
  {
    schemaVersion: '1.0',
    site: {
      name: 'Kanso Studio',
      type: 'design-agency',
      description: 'Independent digital product and brand studio.',
    },
    theme: {
      style: 'editorial',
      fontHeading: 'Fraunces',
      fontBody: 'DM Sans',
      primaryColor: '#1F2937',
      backgroundColor: '#FAF9F6',
      textColor: '#141414',
      borderRadius: 'small',
    },
    sections: [
      {
        id: 'hero-1',
        type: 'hero',
        layout: 'split',
        alignment: 'left',
        content: {
          heading: 'Thoughtful digital craft',
          description: 'We partner with founders to build clear, lasting web products.',
          button: { label: 'Start a project', href: '#contact', variant: 'primary' },
        },
      },
      {
        id: 'features-1',
        type: 'features',
        layout: 'grid',
        content: {
          heading: 'Core capabilities',
          items: [
            { title: 'Brand systems', description: 'Identity, type, and visual rules.' },
            { title: 'Web engineering', description: 'Fast, accessible React applications.' },
          ],
        },
      },
    ],
  },
  null,
  2
);

const INVALID_SAMPLE_JSON = JSON.stringify(
  {
    schemaVersion: '1.0',
    site: {
      name: 'Broken Site',
      type: 'demo',
      description: 'Intentional test payload demonstrating Zod rejection.',
    },
    theme: {
      style: 'minimal',
      fontHeading: 'DM Sans',
      fontBody: 'DM Sans',
      primaryColor: 'not-a-hex',
      backgroundColor: '#FFFFFF',
      textColor: '#111111',
      borderRadius: 'medium',
    },
    sections: [
      {
        id: 'bad-1',
        type: 'raw-script',
        layout: 'full',
        content: {
          heading: 'Unsafe section',
          button: { label: 'Click', href: 'javascript:alert(1)' },
        },
      },
    ],
  },
  null,
  2
);

const folderMap = [
  { path: 'src/app/', role: 'Next.js 16 App Router pages, layouts, metadata routes, and error pages' },
  { path: 'src/app/api/', role: 'Authenticated Route Handlers for projects, generation, editing, restore, and ZIP export' },
  { path: 'src/components/ui/', role: 'Core primitives (Button, Input, Card, Badge, Dialog, Tabs, Alert, Logo)' },
  { path: 'src/components/landing/', role: 'Marketing landing page, interactive preview, pricing, and FAQ' },
  { path: 'src/components/dashboard/', role: 'Project library, search/filters, dialogs, and 5-tab Settings panel' },
  { path: 'src/components/editor/', role: 'Section manager and Properties Inspector with compact form controls' },
  { path: 'src/components/generator/', role: 'Three-panel visual editor, Undo/Redo, version history, and export actions' },
  { path: 'src/components/website-renderer/', role: 'Isolated renderer for 12 section types across desktop, tablet, and mobile' },
  { path: 'src/lib/ai/', role: 'Vendor-agnostic generation/edit contract, prompts, diff summary, and Gemini provider' },
  { path: 'src/lib/editor/', role: 'Immutable schema CRUD helpers for sections, items, site metadata, and theme' },
  { path: 'src/lib/export/', role: 'Standalone Vite + React + Tailwind ZIP exporter with HTML/URL escaping' },
  { path: 'src/lib/supabase/', role: 'Browser & request-scoped server Supabase clients and error formatting' },
  { path: 'src/lib/validations/', role: 'Strict Zod schemas for auth, projects, prompts, and WebsiteSchema JSON' },
  { path: 'src/stores/', role: 'SSR-safe Zustand store for persisted theme, accent, and workspace defaults' },
  { path: 'supabase/migrations/', role: 'Idempotent PostgreSQL schema with strict Row Level Security policies' },
];

const apiRoutes = [
  { route: 'GET /api/health', access: 'Public uptime check (no secrets exposed)' },
  { route: 'GET / POST /api/projects', access: 'Bearer JWT · list & create projects' },
  { route: 'GET / PATCH / DELETE /api/projects/:id', access: 'Bearer JWT · scoped project CRUD' },
  { route: 'POST /api/projects/:id/duplicate', access: 'Bearer JWT · clone project metadata' },
  { route: 'GET / POST /api/projects/:id/versions', access: 'Bearer JWT · list & save immutable snapshots' },
  { route: 'POST /api/projects/:id/generate', access: 'Bearer JWT · draft new site via Gemini' },
  { route: 'POST /api/projects/:id/edit', access: 'Bearer JWT · targeted edit preserving untouched sections' },
  { route: 'POST /api/projects/:id/versions/:versionId/restore', access: 'Bearer JWT · restore as new snapshot' },
  { route: 'POST /api/projects/:id/export', access: 'Bearer JWT · stream Vite + React ZIP archive' },
];

const dbTables = [
  { name: 'profiles', details: 'id (FK auth.users), full_name, avatar_url, timestamps · RLS self-only' },
  { name: 'projects', details: 'id, user_id, name, status, thumbnail_url, current_version_id · RLS owner' },
  { name: 'website_versions', details: 'id, project_id, version_number, website_schema (jsonb) · immutable history' },
  { name: 'generations', details: 'id, project_id, user_id, prompt, response (jsonb), status · audit log' },
];

export function ArchitectureSection() {
  const activeTab = useUIStore((state) => state.activeDocsTab);
  const setActiveTab = useUIStore((state) => state.setActiveDocsTab);
  const [rawJson, setRawJson] = useState(VALID_SAMPLE_JSON);
  const [validationState, setValidationState] = useState<{
    checked: boolean;
    ok: boolean;
    message: string;
    errors: string[];
  }>({
    checked: false,
    ok: true,
    message: '',
    errors: [],
  });

  const envStatus = getSupabaseClientEnvStatus();

  const runValidation = (payload = rawJson) => {
    const result = validateWebsitePayload(payload);
    if (result.ok) {
      setValidationState({
        checked: true,
        ok: true,
        message: `Valid WebsiteSchema v${result.data.schemaVersion} — "${result.data.site.name}" (${result.data.sections.length} section${result.data.sections.length === 1 ? '' : 's'}).`,
        errors: [],
      });
    } else {
      setValidationState({
        checked: true,
        ok: false,
        message: `Rejected ${result.errors.length} schema issue${result.errors.length === 1 ? '' : 's'}.`,
        errors: result.errors,
      });
    }
  };

  return (
    <section id="architecture" className="scroll-mt-24 py-12 border-b-2 border-bs-border">
      <div className="mb-8">
        <p className="text-sm font-semibold text-bs-ink-muted">03. System Architecture</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-bs-ink">
          Codebase, Schema Validator &amp; Database
        </h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-bs-ink-muted">
          Explore the shipped folder layout, protected API routes, live WebsiteSchema validator,
          and PostgreSQL schema with Row Level Security.
        </p>
      </div>

      <Tabs
        ariaLabel="System architecture panels"
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as 'overview' | 'schema' | 'supabase')}
        items={[
          {
            id: 'overview',
            label: 'Folder Structure',
            content: (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Runtime &amp; Module Layout</CardTitle>
                    <CardDescription>
                      Built on Next.js 16 App Router, React 19, Tailwind CSS v4, TypeScript, Zod,
                      Zustand, Supabase, and JSZip.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="divide-y-2 divide-bs-border border-y-2 border-bs-border">
                      {folderMap.map((entry) => (
                        <div
                          key={entry.path}
                          className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                        >
                          <code className="font-mono text-sm font-semibold text-bs-ink whitespace-nowrap">
                            {entry.path}
                          </code>
                          <span className="text-sm text-bs-ink-muted sm:text-right">{entry.role}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>API Route Map</CardTitle>
                    <CardDescription>
                      All project endpoints require a verified Supabase Bearer JWT and enforce row-level ownership.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="divide-y-2 divide-bs-border border-y-2 border-bs-border">
                      {apiRoutes.map((entry) => (
                        <div
                          key={entry.route}
                          className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                        >
                          <code className="font-mono text-xs sm:text-sm font-semibold text-bs-ink break-all">
                            {entry.route}
                          </code>
                          <span className="text-sm text-bs-ink-muted sm:text-right shrink-0">
                            {entry.access}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ),
          },
          {
            id: 'schema',
            label: 'Schema Validator',
            content: (
              <Card>
                <CardHeader>
                  <CardTitle>Live Zod Website Schema Checker</CardTitle>
                  <CardDescription>
                    Tests the real validateWebsitePayload() guardrail that blocks unsafe URLs,
                    unknown section types, and malformed JSON before rendering.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => runValidation(rawJson)}
                    >
                      Validate Schema
                    </Button>
                    <Button
                      size="sm"
                      variant="surface"
                      onClick={() => {
                        setRawJson(VALID_SAMPLE_JSON);
                        runValidation(VALID_SAMPLE_JSON);
                      }}
                    >
                      Load Valid Sample
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setRawJson(INVALID_SAMPLE_JSON);
                        runValidation(INVALID_SAMPLE_JSON);
                      }}
                    >
                      Load Invalid Sample
                    </Button>
                  </div>

                  <Textarea
                    label="WebsiteSchema JSON payload"
                    rows={11}
                    value={rawJson}
                    onChange={(e) => setRawJson(e.target.value)}
                    className="font-mono text-xs"
                  />

                  {validationState.checked ? (
                    validationState.ok ? (
                      <Alert variant="success" title="Schema verified">
                        {validationState.message}
                      </Alert>
                    ) : (
                      <Alert variant="danger" title={validationState.message}>
                        <ul className="mt-1 list-disc space-y-1 pl-4 font-mono text-xs">
                          {validationState.errors.map((err, idx) => (
                            <li key={`${err}-${idx}`}>{err}</li>
                          ))}
                        </ul>
                      </Alert>
                    )
                  ) : null}
                </CardContent>
              </Card>
            ),
          },
          {
            id: 'supabase',
            label: 'Supabase Setup',
            content: (
              <Card>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <CardTitle>PostgreSQL Schema & RLS</CardTitle>
                    <Badge variant={envStatus.supabaseConfigured ? 'success' : 'warning'}>
                      {envStatus.supabaseConfigured ? 'Env Configured' : 'Keys Not Configured'}
                    </Badge>
                  </div>
                  <CardDescription>
                    Migration file prepared at supabase/migrations/0001_initial_schema.sql with
                    strict ownership policies and automatic profile provisioning.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {!envStatus.supabaseConfigured ? (
                    <Alert variant="info" title="Missing public environment keys">
                      Set {envStatus.missingClientVars.join(' and ')} to activate live auth and
                      database persistence.
                    </Alert>
                  ) : null}

                  <div className="divide-y-2 divide-bs-border border-y-2 border-bs-border">
                    {dbTables.map((table) => (
                      <div
                        key={table.name}
                        className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                      >
                        <code className="font-mono text-sm font-semibold text-bs-ink">
                          public.{table.name}
                        </code>
                        <span className="text-sm text-bs-ink-muted sm:text-right">
                          {table.details}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ),
          },
        ]}
      />
    </section>
  );
}
