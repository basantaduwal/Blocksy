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
  { path: 'src/app/', role: 'Next.js 16 App Router layout, pages, globals.css, and upcoming API routes' },
  { path: 'src/components/ui/', role: 'Neubrutalist primitives (Button, Input, Card, Badge, Dialog, Tabs, Alert)' },
  { path: 'src/components/layout/', role: 'Application shells, top bar, and shared layout sections' },
  { path: 'src/lib/validations/', role: 'Zod schemas for AI website JSON, env inspection, and forms' },
  { path: 'src/lib/supabase/', role: 'Browser & request-scoped server Supabase client factories' },
  { path: 'src/lib/ai/', role: 'Vendor-agnostic WebsiteAIProvider contract and registry' },
  { path: 'src/stores/', role: 'SSR-safe Zustand stores for shared UI and upcoming editor state' },
  { path: 'src/types/', role: 'Database row types and structured website JSON definitions' },
  { path: 'supabase/migrations/', role: 'Version-controlled PostgreSQL schema with strict RLS policies' },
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
    <section id="architecture" className="scroll-mt-24 py-12 border-b-2 border-sf-border">
      <div className="mb-8">
        <p className="text-sm font-semibold text-sf-ink-muted">03. Foundation Architecture</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-sf-ink">
          Codebase, Schema Guardrails & Supabase Prep
        </h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-sf-ink-muted">
          Inspect the modular folder structure, test the real Zod website validator used for future
          AI generations, and review the prepared PostgreSQL schema with Row Level Security.
        </p>
      </div>

      <Tabs
        ariaLabel="Foundation architecture panels"
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as 'overview' | 'schema' | 'supabase')}
        items={[
          {
            id: 'overview',
            label: 'Folder Structure',
            content: (
              <Card>
                <CardHeader>
                  <CardTitle>Runtime & Module Layout</CardTitle>
                  <CardDescription>
                    Built on Next.js 16 App Router + React 19 + Tailwind CSS v4 + TypeScript (Route
                    Handlers ready for Phase 4 AI endpoints).
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="divide-y-2 divide-sf-border border-y-2 border-sf-border">
                    {folderMap.map((entry) => (
                      <div
                        key={entry.path}
                        className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                      >
                        <code className="font-mono text-sm font-semibold text-sf-ink whitespace-nowrap">
                          {entry.path}
                        </code>
                        <span className="text-sm text-sf-ink-muted sm:text-right">{entry.role}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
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
                      database persistence in Phase 2/3.
                    </Alert>
                  ) : null}

                  <div className="divide-y-2 divide-sf-border border-y-2 border-sf-border">
                    {dbTables.map((table) => (
                      <div
                        key={table.name}
                        className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                      >
                        <code className="font-mono text-sm font-semibold text-sf-ink">
                          public.{table.name}
                        </code>
                        <span className="text-sm text-sf-ink-muted sm:text-right">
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
