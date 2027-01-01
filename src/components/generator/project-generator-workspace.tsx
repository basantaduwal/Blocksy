'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  FilePlus2,
  History,
  Layers,
  Loader2,
  Monitor,
  Redo2,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Tablet,
  Undo2,
  Wand2,
} from 'lucide-react';
import {
  Alert,
  Badge,
  BlocksyLogo,
  Button,
  Card,
  Select,
  Textarea,
  ThemeToggle,
} from '@/src/components/ui';
import { useAuth } from '@/src/components/auth/auth-provider';
import { PropertiesInspector } from '@/src/components/editor/properties-inspector';
import { SectionListPanel } from '@/src/components/editor/section-list-panel';
import {
  WebsiteRenderer,
  type PreviewViewport,
} from '@/src/components/website-renderer/website-renderer';
import { formatSectionTypeLabel } from '@/src/components/website-renderer/utils';
import { useThemeSync } from '@/src/hooks/use-theme';
import { useUIStore } from '@/src/stores/ui-store';
import { SAMPLE_PREVIEW_WEBSITE } from '@/src/lib/ai/sample-schema';
import {
  QUICK_SECTION_EDIT_SUGGESTIONS,
  QUICK_SITE_EDIT_SUGGESTIONS,
  STARTER_GENERATION_PROMPTS,
  WEBSITE_STYLE_PRESETS,
} from '@/src/lib/ai/schema';
import {
  addSection,
  addSectionItem,
  createBlankWebsiteSchema,
  deleteSection,
  duplicateSection,
  moveSection,
  moveSectionItem,
  removeSectionItem,
  schemasEqual,
  updateSection,
  updateSectionContent,
  updateSectionItem,
  updateSiteMeta,
  updateThemeConfig,
} from '@/src/lib/editor/schema-ops';
import { buildWebsiteZipBlob } from '@/src/lib/export/zip-builder';
import {
  editWebsiteApi,
  exportWebsiteZipApi,
  generateWebsiteApi,
  getProjectWorkspaceApi,
  restoreWebsiteVersionApi,
  saveWebsiteVersionApi,
  type GenerationSummaryRow,
} from '@/src/lib/projects/generator-api';
import { formatRelativeDate } from '@/src/lib/utils/format';
import { formatProjectStatusLabel, SAMPLE_PREVIEW_PROJECTS } from '@/src/lib/utils/projects';
import { editWebsiteRequestSchema } from '@/src/lib/validations/generation';
import { projectIdSchema } from '@/src/lib/validations/project';
import { promptInputSchema, websiteSchema } from '@/src/lib/validations/website';
import type { ProjectRow, WebsiteVersionRow } from '@/src/types/database';
import type {
  SectionType,
  WebsiteSchema,
  WebsiteSection,
  WebsiteSectionContent,
  WebsiteSectionItem,
  WebsiteSiteMeta,
  WebsiteThemeConfig,
  WebsiteThemeStyle,
} from '@/src/types/website';

type LeftPanelTab = 'sections' | 'generate';
type StageTab = 'preview' | 'json';
type InspectorMode = 'section' | 'theme';

const MAX_HISTORY = 40;
const COALESCE_WINDOW_MS = 650;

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

const EDIT_STEPS = [
  'Sending targeted edit to Gemini…',
  'Preserving untouched sections…',
  'Validating updated schema…',
  'Saving new version…',
];

function cloneSchema(schema: WebsiteSchema): WebsiteSchema {
  return JSON.parse(JSON.stringify(schema)) as WebsiteSchema;
}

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

  // Editor draft & undo/redo history
  const [draftSchema, setDraftSchema] = useState<WebsiteSchema | null>(null);
  const [historyPast, setHistoryPast] = useState<WebsiteSchema[]>([]);
  const [historyFuture, setHistoryFuture] = useState<WebsiteSchema[]>([]);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [inspectorMode, setInspectorMode] = useState<InspectorMode>('section');
  const [leftTab, setLeftTab] = useState<LeftPanelTab>('generate');
  const [pendingVersionSwitchId, setPendingVersionSwitchId] = useState<string | null>(null);

  // Save & export state
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // AI Prompt Studio & Targeted Edit state
  const [aiMode, setAiMode] = useState<'edit' | 'generate'>('generate');
  const [prompt, setPrompt] = useState(initialPromptParam.slice(0, 2000));
  const [preferredStyle, setPreferredStyle] = useState<WebsiteThemeStyle | ''>('');
  const [promptError, setPromptError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [genStepIndex, setGenStepIndex] = useState(0);
  const [genError, setGenError] = useState<string | null>(null);
  const [genSummary, setGenSummary] = useState<string | null>(null);

  const [editScope, setEditScope] = useState<'site' | 'section'>('site');
  const [editInstruction, setEditInstruction] = useState('');
  const [editInstructionError, setEditInstructionError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [editStepIndex, setEditStepIndex] = useState(0);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSummary, setEditSummary] = useState<string | null>(null);

  // Version restore state
  const [restoringVersionId, setRestoringVersionId] = useState<string | null>(null);
  const [pendingRestoreVersionId, setPendingRestoreVersionId] = useState<string | null>(null);
  const [versionNotice, setVersionNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Center Stage state
  const [stageTab, setStageTab] = useState<StageTab>('preview');
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [copiedJson, setCopiedJson] = useState(false);

  const hydrated = useUIStore((s) => s.hydrated);
  const defaultPreviewViewport = useUIStore((s) => s.defaultPreviewViewport);
  const defaultPreferredStyle = useUIStore((s) => s.defaultPreferredStyle);
  const prefsAppliedRef = useRef(false);

  useEffect(() => {
    if (hydrated && !prefsAppliedRef.current) {
      setViewport(defaultPreviewViewport);
      setPreferredStyle(defaultPreferredStyle);
      prefsAppliedRef.current = true;
    }
  }, [hydrated, defaultPreviewViewport, defaultPreferredStyle]);

  const draftRef = useRef<WebsiteSchema | null>(null);
  const lastEditMetaRef = useRef<{ key: string | null; at: number }>({ key: null, at: 0 });
  const promptInputRef = useRef<HTMLTextAreaElement | null>(null);
  const editInputRef = useRef<HTMLTextAreaElement | null>(null);

  const aiBusy = generating || editing || Boolean(restoringVersionId);

  useEffect(() => {
    draftRef.current = draftSchema;
  }, [draftSchema]);

  const loadSchemaIntoEditor = useCallback((schema: WebsiteSchema | null, openSections = true) => {
    const next = schema ? cloneSchema(schema) : null;
    draftRef.current = next;
    setDraftSchema(next);
    setHistoryPast([]);
    setHistoryFuture([]);
    lastEditMetaRef.current = { key: null, at: 0 };
    const preferredSection =
      next?.sections.find((s) => s.type === 'hero')?.id ?? next?.sections[0]?.id ?? null;
    setSelectedSectionId(preferredSection);
    setInspectorMode('section');
    setSaveError(null);
    setSaveSuccess(null);
    if (next && openSections) {
      setLeftTab('sections');
      setAiMode('edit');
    } else if (!next) {
      setLeftTab('generate');
      setAiMode('generate');
    } else {
      setAiMode('edit');
    }
  }, []);

  const commitDraftChange = useCallback(
    (next: WebsiteSchema, coalesceKey?: string) => {
      const current = draftRef.current;
      if (!current || schemasEqual(current, next)) return;

      const now = Date.now();
      const shouldCoalesce =
        Boolean(coalesceKey) &&
        lastEditMetaRef.current.key === coalesceKey &&
        now - lastEditMetaRef.current.at < COALESCE_WINDOW_MS;

      if (!shouldCoalesce) {
        const snapshot = cloneSchema(current);
        setHistoryPast((prev) => [...prev.slice(-(MAX_HISTORY - 1)), snapshot]);
      }

      lastEditMetaRef.current = { key: coalesceKey ?? null, at: now };
      setHistoryFuture([]);
      draftRef.current = next;
      setDraftSchema(next);
      setSaveSuccess(null);
      setSaveError(null);
    },
    []
  );

  const handleUndo = useCallback(() => {
    if (historyPast.length === 0 || !draftRef.current) return;
    const previous = historyPast[historyPast.length - 1];
    const currentSnapshot = cloneSchema(draftRef.current);

    setHistoryPast((prev) => prev.slice(0, -1));
    setHistoryFuture((prev) => [currentSnapshot, ...prev.slice(0, MAX_HISTORY - 1)]);
    lastEditMetaRef.current = { key: null, at: 0 };
    draftRef.current = previous;
    setDraftSchema(previous);
    setSaveSuccess(null);
    setSelectedSectionId((currentId) =>
      currentId && previous.sections.some((s) => s.id === currentId)
        ? currentId
        : (previous.sections[0]?.id ?? null)
    );
  }, [historyPast]);

  const handleRedo = useCallback(() => {
    if (historyFuture.length === 0 || !draftRef.current) return;
    const next = historyFuture[0];
    const currentSnapshot = cloneSchema(draftRef.current);

    setHistoryFuture((prev) => prev.slice(1));
    setHistoryPast((prev) => [...prev.slice(-(MAX_HISTORY - 1)), currentSnapshot]);
    lastEditMetaRef.current = { key: null, at: 0 };
    draftRef.current = next;
    setDraftSchema(next);
    setSaveSuccess(null);
    setSelectedSectionId((currentId) =>
      currentId && next.sections.some((s) => s.id === currentId)
        ? currentId
        : (next.sections[0]?.id ?? null)
    );
  }, [historyFuture]);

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
    if (!editing) {
      setEditStepIndex(0);
      return;
    }
    const timer = window.setInterval(() => {
      setEditStepIndex((prev) => (prev < EDIT_STEPS.length - 1 ? prev + 1 : prev));
    }, 2200);
    return () => window.clearInterval(timer);
  }, [editing]);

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
      loadSchemaIntoEditor(SAMPLE_PREVIEW_WEBSITE, true);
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
          payload.versions.find((v) => v.id === payload.project.current_version_id) ??
          payload.versions[0] ??
          null;
        setSelectedVersionId(preferred?.id ?? null);
        loadSchemaIntoEditor(preferred?.website_schema ?? null, Boolean(preferred));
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
  }, [
    authLoading,
    validId,
    isPreview,
    isConfigured,
    session?.access_token,
    rawId,
    searchParams,
    initialPromptParam,
    loadSchemaIntoEditor,
  ]);

  const activeVersion = useMemo(
    () => versions.find((v) => v.id === selectedVersionId) ?? versions[0] ?? null,
    [versions, selectedVersionId]
  );

  const isDirty = useMemo(() => {
    if (!draftSchema) return false;
    if (!activeVersion) return true;
    return !schemasEqual(draftSchema, activeVersion.website_schema);
  }, [draftSchema, activeVersion]);

  const selectedSection = useMemo(() => {
    if (!draftSchema || !selectedSectionId) return null;
    return draftSchema.sections.find((s) => s.id === selectedSectionId) ?? null;
  }, [draftSchema, selectedSectionId]);

  const formattedJson = useMemo(
    () => (draftSchema ? JSON.stringify(draftSchema, null, 2) : ''),
    [draftSchema]
  );

  const handleSaveVersion = useCallback(async () => {
    if (!draftRef.current || !project || generating || saving) return;

    setSaveError(null);
    setSaveSuccess(null);

    const parsed = websiteSchema.safeParse(draftRef.current);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const path = issue && issue.path.length > 0 ? issue.path.join('.') : 'schema';
      setSaveError(`${path}: ${issue?.message ?? 'Fix invalid fields before saving.'}`);
      return;
    }

    if (isPreview) {
      setSaveError(
        'Local preview mode allows full editing in-browser. Sign in with Supabase connected to save new versions.'
      );
      return;
    }

    if (!session?.access_token) {
      setSaveError('Your session expired. Please sign in again to save.');
      return;
    }

    setSaving(true);
    try {
      const saved = await saveWebsiteVersionApi(session.access_token, project.id, parsed.data);
      setVersions((prev) => [saved, ...prev]);
      setProject((prev) =>
        prev ? { ...prev, current_version_id: saved.id, updated_at: saved.created_at } : prev
      );
      setSelectedVersionId(saved.id);
      draftRef.current = cloneSchema(saved.website_schema);
      setDraftSchema(draftRef.current);
      setSaveSuccess(`Saved as v${saved.version_number}`);
      window.setTimeout(() => {
        setSaveSuccess((prev) => (prev === `Saved as v${saved.version_number}` ? null : prev));
      }, 3200);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save version right now.');
    } finally {
      setSaving(false);
    }
  }, [project, generating, saving, isPreview, session?.access_token]);

  // Global editor keyboard shortcuts: Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl/Cmd+Y, Ctrl/Cmd+S
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;

      const key = event.key.toLowerCase();
      if (key === 's') {
        if (draftRef.current && isDirty) {
          event.preventDefault();
          void handleSaveVersion();
        }
        return;
      }

      const target = event.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        Boolean(target?.isContentEditable);

      if (isEditable) return;

      if (key === 'z' && !event.shiftKey) {
        if (historyPast.length > 0) {
          event.preventDefault();
          handleUndo();
        }
      } else if ((key === 'z' && event.shiftKey) || key === 'y') {
        if (historyFuture.length > 0) {
          event.preventDefault();
          handleRedo();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo, handleSaveVersion, historyPast.length, historyFuture.length, isDirty]);

  const handleSelectSection = useCallback((sectionId: string) => {
    setSelectedSectionId(sectionId);
    setInspectorMode('section');
  }, []);

  const handleRequestAiEdit = useCallback((sectionId: string) => {
    setSelectedSectionId(sectionId);
    setInspectorMode('section');
    setLeftTab('generate');
    setAiMode('edit');
    setEditScope('section');
    setEditError(null);
    window.setTimeout(() => editInputRef.current?.focus(), 60);
  }, []);

  const handleStartBlankTemplate = useCallback(() => {
    if (!project) return;
    const blank = createBlankWebsiteSchema(project.name, project.description);
    loadSchemaIntoEditor(blank, true);
    setStageTab('preview');
  }, [project, loadSchemaIntoEditor]);

  const handleMoveSection = useCallback(
    (sectionId: string, direction: 'up' | 'down') => {
      const current = draftRef.current;
      if (!current) return;
      commitDraftChange(moveSection(current, sectionId, direction));
    },
    [commitDraftChange]
  );

  const handleDuplicateSection = useCallback(
    (sectionId: string) => {
      const current = draftRef.current;
      if (!current) return;
      const { schema, newSectionId } = duplicateSection(current, sectionId);
      if (!newSectionId) return;
      commitDraftChange(schema);
      setSelectedSectionId(newSectionId);
      setInspectorMode('section');
    },
    [commitDraftChange]
  );

  const handleDeleteSection = useCallback(
    (sectionId: string) => {
      const current = draftRef.current;
      if (!current) return;
      const { schema, nextSelectedId } = deleteSection(current, sectionId);
      if (schema === current) return;
      commitDraftChange(schema);
      setSelectedSectionId(nextSelectedId);
    },
    [commitDraftChange]
  );

  const handleAddSection = useCallback(
    (type: SectionType) => {
      const current = draftRef.current;
      if (!current) return;
      const { schema, newSectionId } = addSection(current, type, selectedSectionId);
      if (!newSectionId) return;
      commitDraftChange(schema);
      setSelectedSectionId(newSectionId);
      setInspectorMode('section');
      setStageTab('preview');
    },
    [commitDraftChange, selectedSectionId]
  );

  const handleUpdateSection = useCallback(
    (sectionId: string, updater: (section: WebsiteSection) => WebsiteSection) => {
      const current = draftRef.current;
      if (!current) return;
      commitDraftChange(updateSection(current, sectionId, updater), `sec-${sectionId}`);
    },
    [commitDraftChange]
  );

  const handleUpdateContent = useCallback(
    (sectionId: string, patch: Partial<WebsiteSectionContent>) => {
      const current = draftRef.current;
      if (!current) return;
      const keys = Object.keys(patch).sort().join(',');
      commitDraftChange(
        updateSectionContent(current, sectionId, patch),
        `content-${sectionId}-${keys}`
      );
    },
    [commitDraftChange]
  );

  const handleUpdateItem = useCallback(
    (sectionId: string, itemIndex: number, patch: Partial<WebsiteSectionItem>) => {
      const current = draftRef.current;
      if (!current) return;
      const keys = Object.keys(patch).sort().join(',');
      commitDraftChange(
        updateSectionItem(current, sectionId, itemIndex, patch),
        `item-${sectionId}-${itemIndex}-${keys}`
      );
    },
    [commitDraftChange]
  );

  const handleAddItem = useCallback(
    (sectionId: string) => {
      const current = draftRef.current;
      if (!current) return;
      commitDraftChange(addSectionItem(current, sectionId));
    },
    [commitDraftChange]
  );

  const handleRemoveItem = useCallback(
    (sectionId: string, itemIndex: number) => {
      const current = draftRef.current;
      if (!current) return;
      commitDraftChange(removeSectionItem(current, sectionId, itemIndex));
    },
    [commitDraftChange]
  );

  const handleMoveItem = useCallback(
    (sectionId: string, itemIndex: number, direction: 'up' | 'down') => {
      const current = draftRef.current;
      if (!current) return;
      commitDraftChange(moveSectionItem(current, sectionId, itemIndex, direction));
    },
    [commitDraftChange]
  );

  const handleUpdateSite = useCallback(
    (patch: Partial<WebsiteSiteMeta>) => {
      const current = draftRef.current;
      if (!current) return;
      const keys = Object.keys(patch).sort().join(',');
      commitDraftChange(updateSiteMeta(current, patch), `site-${keys}`);
    },
    [commitDraftChange]
  );

  const handleUpdateTheme = useCallback(
    (patch: Partial<WebsiteThemeConfig>) => {
      const current = draftRef.current;
      if (!current) return;
      const keys = Object.keys(patch).sort().join(',');
      commitDraftChange(updateThemeConfig(current, patch), `theme-${keys}`);
    },
    [commitDraftChange]
  );

  const handleRequestVersionSwitch = useCallback(
    (versionId: string) => {
      if (versionId === selectedVersionId) return;
      if (isDirty) {
        setPendingVersionSwitchId(versionId);
        return;
      }
      const target = versions.find((v) => v.id === versionId);
      if (!target) return;
      setSelectedVersionId(target.id);
      loadSchemaIntoEditor(target.website_schema, true);
      setStageTab('preview');
    },
    [selectedVersionId, isDirty, versions, loadSchemaIntoEditor]
  );

  const confirmPendingVersionSwitch = useCallback(() => {
    if (!pendingVersionSwitchId) return;
    const target = versions.find((v) => v.id === pendingVersionSwitchId);
    setPendingVersionSwitchId(null);
    if (!target) return;
    setSelectedVersionId(target.id);
    loadSchemaIntoEditor(target.website_schema, true);
    setStageTab('preview');
  }, [pendingVersionSwitchId, versions, loadSchemaIntoEditor]);

  const executeVersionRestore = useCallback(
    async (versionId: string) => {
      setVersionNotice(null);
      setPendingRestoreVersionId(null);

      if (isPreview) {
        setVersionNotice({
          type: 'error',
          text: 'Restoring saved versions requires a signed-in Supabase session.',
        });
        return;
      }

      if (!session?.access_token || !project) {
        setVersionNotice({
          type: 'error',
          text: 'Your session expired. Please sign in again.',
        });
        return;
      }

      setRestoringVersionId(versionId);
      try {
        const result = await restoreWebsiteVersionApi(
          session.access_token,
          project.id,
          versionId
        );
        setVersions((prev) => [result.version, ...prev]);
        setProject((prev) =>
          prev
            ? {
                ...prev,
                current_version_id: result.version.id,
                updated_at: result.version.created_at,
              }
            : prev
        );
        setSelectedVersionId(result.version.id);
        loadSchemaIntoEditor(result.version.website_schema, false);
        setLeftTab('generate');
        setStageTab('preview');
        setVersionNotice({
          type: 'success',
          text: `Restored v${result.restoredFromVersionNumber} as new snapshot v${result.version.version_number}.`,
        });
      } catch (err) {
        setVersionNotice({
          type: 'error',
          text: err instanceof Error ? err.message : 'Unable to restore version right now.',
        });
      } finally {
        setRestoringVersionId(null);
      }
    },
    [isPreview, session?.access_token, project, loadSchemaIntoEditor]
  );

  const handleRequestVersionRestore = useCallback(
    (versionId: string) => {
      if (isDirty) {
        setPendingVersionSwitchId(null);
        setPendingRestoreVersionId(versionId);
        return;
      }
      void executeVersionRestore(versionId);
    },
    [isDirty, executeVersionRestore]
  );

  const handleApplyAiEdit = async (event: FormEvent) => {
    event.preventDefault();
    setEditError(null);
    setEditSummary(null);

    const current = draftRef.current;
    if (!current) {
      setEditError('Generate a website or start from a blank template first.');
      return;
    }

    const targetId =
      editScope === 'section' && selectedSectionId && current.sections.some((s) => s.id === selectedSectionId)
        ? selectedSectionId
        : undefined;

    const parsed = editWebsiteRequestSchema.safeParse({
      instruction: editInstruction,
      currentSchema: current,
      targetSectionId: targetId,
    });

    if (!parsed.success) {
      setEditInstructionError(parsed.error.issues[0]?.message ?? 'Describe what you want to change.');
      return;
    }
    setEditInstructionError(null);

    if (isPreview) {
      setEditError(
        'Live Gemini editing requires a signed-in Supabase session so edited versions can be saved privately.'
      );
      return;
    }

    if (!session?.access_token || !project) {
      setEditError('Your session expired. Please sign in again.');
      return;
    }

    const preEditSnapshot = cloneSchema(current);
    setEditing(true);
    try {
      const result = await editWebsiteApi(session.access_token, project.id, parsed.data);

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
        prev
          ? {
              ...prev,
              current_version_id: result.version.id,
              updated_at: result.version.created_at,
            }
          : prev
      );
      setSelectedVersionId(result.version.id);

      const nextSchema = cloneSchema(result.version.website_schema);
      setHistoryPast((prev) => [...prev.slice(-(MAX_HISTORY - 1)), preEditSnapshot]);
      setHistoryFuture([]);
      lastEditMetaRef.current = { key: null, at: 0 };
      draftRef.current = nextSchema;
      setDraftSchema(nextSchema);
      setSelectedSectionId((curr) =>
        curr && nextSchema.sections.some((s) => s.id === curr)
          ? curr
          : (nextSchema.sections[0]?.id ?? null)
      );
      setEditInstruction('');
      setEditSummary(result.summary);
      setStageTab('preview');
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Unable to apply AI edit right now.');
    } finally {
      setEditing(false);
    }
  };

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
        prev
          ? {
              ...prev,
              current_version_id: result.version.id,
              updated_at: result.version.created_at,
            }
          : prev
      );
      setSelectedVersionId(result.version.id);
      loadSchemaIntoEditor(result.version.website_schema, true);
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

  const handleExportZip = async () => {
    const current = draftRef.current;
    if (!current || !project || exporting || aiBusy) return;

    setSaveError(null);
    setSaveSuccess(null);

    const parsed = websiteSchema.safeParse(current);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const path = issue && issue.path.length > 0 ? issue.path.join('.') : 'schema';
      setSaveError(`${path}: ${issue?.message ?? 'Fix invalid fields before exporting.'}`);
      return;
    }

    setExporting(true);
    try {
      let blob: Blob;
      let filename: string;

      if (isPreview) {
        const built = await buildWebsiteZipBlob(parsed.data);
        blob = built.blob;
        filename = built.filename;
      } else {
        if (!session?.access_token) {
          setSaveError('Your session expired. Please sign in again to export.');
          return;
        }
        const exported = await exportWebsiteZipApi(
          session.access_token,
          project.id,
          parsed.data
        );
        blob = exported.blob;
        filename = exported.filename;
      }

      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);

      setSaveSuccess(`Exported ${filename}`);
      window.setTimeout(() => {
        setSaveSuccess((prev) => (prev === `Exported ${filename}` ? null : prev));
      }, 3600);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to export ZIP right now.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bs-canvas text-bs-ink flex flex-col">
        <header className="w-full border-b-2 border-bs-border bg-bs-surface">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <Link href="/dashboard" aria-label="Blocksy Dashboard" className="shrink-0">
                <BlocksyLogo size="sm" showWordmark={false} />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-bs-ink-muted hover:text-bs-ink"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </Link>
            </div>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center p-6">
          <Card className="w-full max-w-md text-center" padding="lg">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-bs-ink" aria-hidden="true" />
            <p className="mt-3 font-display text-lg font-bold text-bs-ink">Loading editor…</p>
          </Card>
        </main>
      </div>
    );
  }

  if (loadError || !project) {
    return (
      <div className="min-h-screen bg-bs-canvas text-bs-ink flex flex-col">
        <header className="w-full border-b-2 border-bs-border bg-bs-surface">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <Link href="/dashboard" aria-label="Blocksy Dashboard" className="shrink-0">
                <BlocksyLogo size="sm" showWordmark={false} />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-bs-ink-muted hover:text-bs-ink"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </Link>
            </div>
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-12 sm:px-6">
          <Card className="w-full bs-border-thick bs-shadow-lg" padding="lg">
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
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-bs-canvas text-bs-ink flex flex-col">
      {/* Studio Editor Top Bar */}
      <header className="sticky top-0 z-30 shrink-0 w-full border-b-2 border-bs-border bg-bs-surface">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Link
              href="/dashboard"
              aria-label="Back to Blocksy Dashboard"
              className="hidden sm:inline-flex shrink-0 items-center"
            >
              <BlocksyLogo size="sm" showWordmark={false} />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 text-sm font-semibold text-bs-ink-muted hover:text-bs-ink whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden md:inline">Dashboard</span>
            </Link>
            <span aria-hidden="true" className="hidden md:inline text-bs-ink-muted">
              /
            </span>
            <h1 className="truncate font-display text-sm sm:text-base font-extrabold text-bs-ink">
              {project.name}
            </h1>
            <Badge variant="neutral" className="hidden xl:inline-flex shrink-0">
              {formatProjectStatusLabel(project.status)}
            </Badge>
            {activeVersion ? (
              <Badge variant="accent" className="shrink-0 font-mono tabular-nums">
                v{activeVersion.version_number}
              </Badge>
            ) : null}
            {isDirty ? (
              <Badge variant="warning" className="hidden sm:inline-flex shrink-0">
                Unsaved
              </Badge>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Undo / Redo */}
            <div className="inline-flex items-center rounded-[4px] bs-border bg-bs-canvas p-0.5">
              <button
                type="button"
                onClick={handleUndo}
                disabled={historyPast.length === 0 || aiBusy}
                aria-label="Undo"
                title="Undo (Ctrl+Z)"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] text-bs-ink hover:bg-bs-surface-muted disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Undo2 className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={historyFuture.length === 0 || aiBusy}
                aria-label="Redo"
                title="Redo (Ctrl+Shift+Z)"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] text-bs-ink hover:bg-bs-surface-muted disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Redo2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <Button
              type="button"
              variant="surface"
              size="sm"
              onClick={() => void handleExportZip()}
              disabled={!draftSchema || exporting || aiBusy}
              isLoading={exporting}
              loadingLabel="Zipping…"
              className="whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Export ZIP</span>
            </Button>

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => void handleSaveVersion()}
              disabled={!draftSchema || !isDirty || saving || aiBusy}
              isLoading={saving}
              loadingLabel="Saving…"
              className="whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Save Version</span>
              <span className="sm:hidden">Save</span>
            </Button>

            <ThemeToggle />
          </div>
        </div>
      </header>

      {isPreview ? (
        <div className="shrink-0 border-b-2 border-bs-border bg-bs-warning-surface px-4 py-1.5 text-center text-xs font-semibold text-bs-warning-ink sm:px-6">
          Local preview mode — edit sections, copy, and theme freely in-browser. Sign in with Supabase connected to generate with Gemini and save new versions.
        </div>
      ) : null}

      {saveError ? (
        <div className="shrink-0 border-b-2 border-bs-border bg-bs-danger-surface px-4 py-2 text-xs font-semibold text-bs-danger-ink sm:px-6 flex items-center justify-between gap-4">
          <span>{saveError}</span>
          <button
            type="button"
            onClick={() => setSaveError(null)}
            className="cursor-pointer font-bold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {saveSuccess ? (
        <div className="shrink-0 border-b-2 border-bs-border bg-bs-mint px-4 py-1.5 text-center text-xs font-bold text-[#171717] sm:px-6">
          {saveSuccess}
        </div>
      ) : null}

      {/* Three-Panel Visual Website Editor */}
      <main className="grid w-full flex-1 min-h-0 grid-cols-1 lg:grid-cols-[290px_1fr_320px]">
        {/* Left Panel: Sections Manager | AI Generate & History */}
        <aside className="flex min-h-0 flex-col border-b-2 border-bs-border bg-bs-surface lg:border-b-0 lg:border-r-2">
          <div className="shrink-0 border-b-2 border-bs-border p-3">
            <div
              role="tablist"
              aria-label="Left panel mode"
              className="grid grid-cols-2 gap-1.5 rounded-[4px] bs-border bg-bs-canvas p-1"
            >
              <button
                role="tab"
                type="button"
                aria-selected={leftTab === 'sections'}
                onClick={() => setLeftTab('sections')}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-xs font-bold transition-colors ${
                  leftTab === 'sections'
                    ? 'bg-bs-ink text-bs-canvas'
                    : 'text-bs-ink-muted hover:text-bs-ink'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                Sections
              </button>
              <button
                role="tab"
                type="button"
                aria-selected={leftTab === 'generate'}
                onClick={() => setLeftTab('generate')}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-xs font-bold transition-colors ${
                  leftTab === 'generate'
                    ? 'bg-bs-ink text-bs-canvas'
                    : 'text-bs-ink-muted hover:text-bs-ink'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                AI Studio
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {leftTab === 'sections' ? (
              draftSchema ? (
                <SectionListPanel
                  schema={draftSchema}
                  selectedSectionId={selectedSectionId}
                  inspectorMode={inspectorMode}
                  onSelectSection={handleSelectSection}
                  onOpenThemeInspector={() => setInspectorMode('theme')}
                  onMoveSection={handleMoveSection}
                  onDuplicateSection={handleDuplicateSection}
                  onDeleteSection={handleDeleteSection}
                  onAddSection={handleAddSection}
                />
              ) : (
                <div className="p-5 text-center space-y-3">
                  <p className="font-display text-sm font-bold text-bs-ink">No sections yet</p>
                  <p className="text-xs leading-relaxed text-bs-ink-muted">
                    Start from a clean blank template or switch to AI Studio to create a site with AI.
                  </p>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    className="w-full"
                    onClick={handleStartBlankTemplate}
                  >
                    <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Start from Blank Template
                  </Button>
                </div>
              )
            ) : (
              <div className="flex flex-col">
                {/* Targeted Edit vs New Site Mode Switcher */}
                {draftSchema ? (
                  <div className="border-b-2 border-bs-border bg-bs-canvas/60 px-4 pt-3 pb-2.5">
                    <div
                      role="group"
                      aria-label="AI Studio mode"
                      className="grid grid-cols-2 gap-1.5"
                    >
                      <button
                        type="button"
                        aria-pressed={aiMode === 'edit'}
                        onClick={() => setAiMode('edit')}
                        className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border-2 px-2 py-1 text-[11px] font-bold transition-colors ${
                          aiMode === 'edit'
                            ? 'border-bs-border bg-bs-accent text-bs-accent-ink'
                            : 'border-bs-border bg-bs-surface text-bs-ink-muted hover:text-bs-ink'
                        }`}
                      >
                        <Wand2 className="h-3 w-3" aria-hidden="true" />
                        Edit Site
                      </button>
                      <button
                        type="button"
                        aria-pressed={aiMode === 'generate'}
                        onClick={() => setAiMode('generate')}
                        className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border-2 px-2 py-1 text-[11px] font-bold transition-colors ${
                          aiMode === 'generate'
                            ? 'border-bs-border bg-bs-accent text-bs-accent-ink'
                            : 'border-bs-border bg-bs-surface text-bs-ink-muted hover:text-bs-ink'
                        }`}
                      >
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        New Site
                      </button>
                    </div>
                  </div>
                ) : null}

                {draftSchema && aiMode === 'edit' ? (
                  <form
                    onSubmit={handleApplyAiEdit}
                    noValidate
                    className="p-4 space-y-3.5 border-b-2 border-bs-border"
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-[4px] bs-border bg-bs-lavender">
                        <Wand2 className="h-3.5 w-3.5 text-[#171717]" aria-hidden="true" />
                      </div>
                      <div>
                        <h2 className="font-display text-sm font-extrabold text-bs-ink leading-tight">
                          Targeted AI Edit
                        </h2>
                        <p className="text-[11px] text-bs-ink-muted">
                          Keeps untouched sections intact
                        </p>
                      </div>
                    </div>

                    {/* Edit Scope Picker */}
                    <div className="space-y-1.5">
                      <span className="text-xs font-bold text-bs-ink">Apply changes to</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          aria-pressed={editScope === 'site'}
                          onClick={() => setEditScope('site')}
                          className={`cursor-pointer rounded-[4px] border-2 px-2 py-1.5 text-[11px] font-bold transition-colors truncate ${
                            editScope === 'site'
                              ? 'border-bs-border bg-bs-ink text-bs-canvas'
                              : 'border-bs-border bg-bs-canvas text-bs-ink hover:bg-bs-surface-muted'
                          }`}
                        >
                          Whole site
                        </button>
                        <button
                          type="button"
                          disabled={!selectedSection}
                          aria-pressed={editScope === 'section'}
                          onClick={() => setEditScope('section')}
                          className={`cursor-pointer rounded-[4px] border-2 px-2 py-1.5 text-[11px] font-bold transition-colors truncate disabled:cursor-not-allowed disabled:opacity-40 ${
                            editScope === 'section'
                              ? 'border-bs-border bg-bs-ink text-bs-canvas'
                              : 'border-bs-border bg-bs-canvas text-bs-ink hover:bg-bs-surface-muted'
                          }`}
                        >
                          {selectedSection
                            ? formatSectionTypeLabel(selectedSection.type)
                            : 'Select section'}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <label htmlFor="ai-edit-instruction" className="text-xs font-bold text-bs-ink">
                          What should change?
                        </label>
                        <span className="font-mono text-[10px] tabular-nums text-bs-ink-muted">
                          {editInstruction.trim().length}/1500
                        </span>
                      </div>
                      <Textarea
                        ref={editInputRef}
                        id="ai-edit-instruction"
                        rows={4}
                        maxLength={1500}
                        placeholder={
                          editScope === 'section' && selectedSection
                            ? `e.g., Rewrite the ${formatSectionTypeLabel(selectedSection.type).toLowerCase()} headline to feel more direct and add a stronger call to action…`
                            : 'e.g., Add a 4-question FAQ section above the footer, or shift the color palette to warm charcoal and sand…'
                        }
                        value={editInstruction}
                        onChange={(e) => {
                          setEditInstruction(e.target.value);
                          if (editInstructionError) setEditInstructionError(null);
                        }}
                        error={editInstructionError ?? undefined}
                        disabled={aiBusy}
                        className="text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-bs-ink-muted">Quick ideas</p>
                      <div className="space-y-1.5">
                        {(editScope === 'section' && selectedSection
                          ? QUICK_SECTION_EDIT_SUGGESTIONS
                          : QUICK_SITE_EDIT_SUGGESTIONS
                        ).map((suggestion) => (
                          <button
                            key={suggestion}
                            type="button"
                            disabled={aiBusy}
                            onClick={() => {
                              setEditInstruction(suggestion);
                              setEditInstructionError(null);
                            }}
                            className="block w-full cursor-pointer rounded-[4px] border-2 border-bs-border bg-bs-canvas px-2.5 py-1.5 text-left text-[11px] font-semibold text-bs-ink transition-colors hover:bg-bs-surface-muted disabled:cursor-not-allowed disabled:opacity-50 leading-snug"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      className="w-full"
                      isLoading={editing}
                      loadingLabel={EDIT_STEPS[editStepIndex]}
                      disabled={generating || Boolean(restoringVersionId)}
                    >
                      <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Apply AI Edit
                    </Button>

                    {editError ? (
                      <Alert variant="danger" title="Edit failed">
                        {editError}
                      </Alert>
                    ) : null}

                    {editSummary ? (
                      <Alert variant="success" title="Edit saved">
                        {editSummary}
                      </Alert>
                    ) : null}
                  </form>
                ) : (
                  <form
                    onSubmit={handleGenerate}
                    noValidate
                    className="p-4 space-y-3.5 border-b-2 border-bs-border"
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-[4px] bs-border bg-bs-accent">
                        <Sparkles className="h-3.5 w-3.5 text-bs-accent-ink" aria-hidden="true" />
                      </div>
                      <div>
                        <h2 className="font-display text-sm font-extrabold text-bs-ink leading-tight">
                          AI Website Generator
                        </h2>
                        <p className="text-[11px] text-bs-ink-muted">Structured JSON via Gemini</p>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <label htmlFor="website-prompt" className="text-xs font-bold text-bs-ink">
                          Describe your website
                        </label>
                        <span className="font-mono text-[10px] tabular-nums text-bs-ink-muted">
                          {prompt.trim().length}/2000
                        </span>
                      </div>
                      <Textarea
                        ref={promptInputRef}
                        id="website-prompt"
                        rows={4}
                        maxLength={2000}
                        placeholder="Describe the business, audience, sections you need, tone, and call to action…"
                        value={prompt}
                        onChange={(e) => {
                          setPrompt(e.target.value);
                          if (promptError) setPromptError(null);
                        }}
                        error={promptError ?? undefined}
                        disabled={aiBusy}
                        className="text-xs"
                      />
                    </div>

                    <Select
                      id="preferred-style"
                      label="Visual direction"
                      options={STYLE_OPTIONS}
                      value={preferredStyle}
                      onChange={(e) => setPreferredStyle(e.target.value as WebsiteThemeStyle | '')}
                      disabled={aiBusy}
                      className="h-9 text-xs"
                    />

                    <div className="space-y-1.5">
                      <p className="text-[11px] font-bold text-bs-ink-muted">Starter briefs</p>
                      <div className="grid grid-cols-2 gap-1.5">
                        {STARTER_GENERATION_PROMPTS.map((starter) => (
                          <button
                            key={starter.label}
                            type="button"
                            disabled={aiBusy}
                            onClick={() => {
                              setPrompt(starter.prompt);
                              setPreferredStyle(starter.style);
                              setPromptError(null);
                            }}
                            className="cursor-pointer rounded-[4px] border-2 border-bs-border bg-bs-canvas px-2 py-1.5 text-left text-[11px] font-bold text-bs-ink transition-colors hover:bg-bs-surface-muted disabled:cursor-not-allowed disabled:opacity-50 truncate"
                          >
                            {starter.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      className="w-full"
                      isLoading={generating}
                      loadingLabel={GENERATION_STEPS[genStepIndex]}
                      disabled={editing || Boolean(restoringVersionId)}
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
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
                )}

                {/* Version History & Immutable Restore */}
                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-bs-ink-muted">
                      <History className="h-3.5 w-3.5" aria-hidden="true" />
                      Versions
                    </h3>
                    <span className="font-mono text-xs tabular-nums text-bs-ink-muted">
                      {versions.length}
                    </span>
                  </div>

                  {versionNotice ? (
                    <Alert
                      variant={versionNotice.type === 'success' ? 'success' : 'danger'}
                      title={versionNotice.type === 'success' ? 'Version restored' : 'Restore failed'}
                    >
                      {versionNotice.text}
                    </Alert>
                  ) : null}

                  {pendingVersionSwitchId ? (
                    <div className="rounded-[4px] border-2 border-bs-border bg-bs-warning-surface p-2.5 text-xs text-bs-warning-ink space-y-2">
                      <p className="font-semibold">
                        You have unsaved edits. Discard them and load the selected version?
                      </p>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          className="h-7 px-2.5 text-xs"
                          onClick={confirmPendingVersionSwitch}
                        >
                          Discard &amp; Switch
                        </Button>
                        <Button
                          type="button"
                          variant="surface"
                          size="sm"
                          className="h-7 px-2.5 text-xs"
                          onClick={() => setPendingVersionSwitchId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  {pendingRestoreVersionId ? (
                    <div className="rounded-[4px] border-2 border-bs-border bg-bs-warning-surface p-2.5 text-xs text-bs-warning-ink space-y-2">
                      <p className="font-semibold">
                        Discard unsaved edits and restore this version as a new snapshot?
                      </p>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          className="h-7 px-2.5 text-xs"
                          onClick={() => void executeVersionRestore(pendingRestoreVersionId)}
                        >
                          Restore snapshot
                        </Button>
                        <Button
                          type="button"
                          variant="surface"
                          size="sm"
                          className="h-7 px-2.5 text-xs"
                          onClick={() => setPendingRestoreVersionId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  {versions.length === 0 ? (
                    <p className="text-xs leading-relaxed text-bs-ink-muted">
                      No saved versions yet. Generate with AI or save your edited template to create v1.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {versions.map((version, idx) => {
                        const selected = version.id === activeVersion?.id;
                        const isCurrent =
                          project.current_version_id === version.id ||
                          (!project.current_version_id && idx === 0);
                        const isRestoring = restoringVersionId === version.id;

                        return (
                          <li
                            key={version.id}
                            className={`rounded-[4px] border-2 transition-colors ${
                              selected
                                ? 'border-bs-border bg-bs-accent text-bs-accent-ink bs-shadow-sm'
                                : 'border-bs-border bg-bs-canvas text-bs-ink'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleRequestVersionSwitch(version.id)}
                              aria-pressed={selected}
                              className="flex w-full cursor-pointer items-start justify-between gap-2 px-2.5 pt-2 pb-1.5 text-left"
                            >
                              <div className="min-w-0">
                                <p className="font-display text-xs font-bold truncate">
                                  v{version.version_number} · {version.website_schema.site.name}
                                </p>
                                <p className="mt-0.5 text-[11px] opacity-80 truncate">
                                  {version.website_schema.theme.style} ·{' '}
                                  {version.website_schema.sections.length} sections
                                </p>
                              </div>
                              <span className="shrink-0 font-mono text-[10px] tabular-nums opacity-75">
                                {formatRelativeDate(version.created_at)}
                              </span>
                            </button>

                            <div className="flex items-center justify-between gap-2 border-t border-current/15 px-2.5 py-1">
                              <span className="font-mono text-[10px] font-bold uppercase opacity-75">
                                {isCurrent ? 'Current' : 'Snapshot'}
                              </span>
                              {!isCurrent ? (
                                <button
                                  type="button"
                                  disabled={aiBusy}
                                  onClick={() => handleRequestVersionRestore(version.id)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-[3px] px-1.5 py-0.5 text-[11px] font-bold hover:bg-black/10 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  {isRestoring ? (
                                    <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                                  ) : (
                                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                                  )}
                                  Restore
                                </button>
                              ) : null}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {generations.some((g) => g.status === 'failed') ? (
                    <div className="pt-2.5 border-t-2 border-bs-border/30 space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-bs-ink-muted">
                        Recent Failed Attempts
                      </p>
                      {generations
                        .filter((g) => g.status === 'failed')
                        .slice(0, 3)
                        .map((failed) => (
                          <div
                            key={failed.id}
                            className="rounded-[4px] border-2 border-bs-border bg-bs-danger-surface px-2.5 py-2 text-[11px] text-bs-danger-ink"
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
              </div>
            )}
          </div>
        </aside>

        {/* Center Panel: Interactive Website Canvas / JSON View */}
        <section className="flex min-h-0 min-w-0 flex-col bg-bs-surface-muted border-b-2 border-bs-border lg:border-b-0">
          {/* Canvas Toolbar */}
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b-2 border-bs-border bg-bs-surface px-4 py-2">
            <div role="tablist" aria-label="Canvas view" className="inline-flex items-center gap-1.5">
              {(
                [
                  { id: 'preview', label: 'Preview', Icon: Eye },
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
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border-2 px-2.5 py-1 text-xs font-bold transition-colors ${
                      active
                        ? 'border-bs-border bg-bs-ink text-bs-canvas'
                        : 'border-bs-border bg-bs-canvas text-bs-ink hover:bg-bs-surface-muted'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {stageTab === 'preview' && draftSchema ? (
                <div
                  role="group"
                  aria-label="Preview viewport size"
                  className="inline-flex rounded-[4px] bs-border bg-bs-canvas p-0.5"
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
                            ? 'bg-bs-ink text-bs-canvas'
                            : 'text-bs-ink-muted hover:text-bs-ink'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {stageTab === 'json' && draftSchema ? (
                <div className="inline-flex items-center gap-2">
                  <Button
                    variant="surface"
                    size="sm"
                    className="h-8 text-xs"
                    disabled={exporting || aiBusy}
                    isLoading={exporting}
                    loadingLabel="Zipping…"
                    onClick={() => void handleExportZip()}
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Export ZIP
                  </Button>
                  <Button variant="surface" size="sm" className="h-8 text-xs" onClick={handleCopyJson}>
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
                </div>
              ) : null}
            </div>
          </div>

          {/* Canvas Scrollable Area */}
          <div className="min-h-0 flex-1 overflow-auto p-4 sm:p-5">
            {generating || editing ? (
              <div className="flex h-full min-h-[420px] items-center justify-center">
                <Card className="w-full max-w-md bs-border-thick bs-shadow-lg text-center" padding="lg">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[4px] bs-border bg-bs-accent">
                    <Loader2 className="h-6 w-6 animate-spin text-bs-accent-ink" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 font-display text-xl font-extrabold text-bs-ink">
                    {editing ? EDIT_STEPS[editStepIndex] : GENERATION_STEPS[genStepIndex]}
                  </h2>
                  <p className="mt-2 text-sm text-bs-ink-muted">
                    {editing
                      ? 'Applying your instruction while keeping unrelated sections and styling intact.'
                      : 'Building your site layout, copy, and isolated visual theme. This may take a moment.'}
                  </p>
                </Card>
              </div>
            ) : !draftSchema ? (
              <div className="flex h-full min-h-[420px] items-center justify-center">
                <Card className="w-full max-w-lg bs-border-thick bs-shadow-lg text-center" padding="lg">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[4px] bs-border bg-bs-accent">
                    <Sparkles className="h-6 w-6 text-bs-accent-ink" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-extrabold text-bs-ink">
                    Start building your website
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-bs-ink-muted">
                    Generate a complete multi-section site with Gemini or start from a clean blank template you can customize section by section.
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <Button
                      type="button"
                      variant="primary"
                      onClick={() => {
                        setLeftTab('generate');
                        setAiMode('generate');
                        window.setTimeout(() => promptInputRef.current?.focus(), 60);
                      }}
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      Generate with AI
                    </Button>
                    <Button type="button" variant="surface" onClick={handleStartBlankTemplate}>
                      <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                      Start from Blank Template
                    </Button>
                  </div>
                </Card>
              </div>
            ) : stageTab === 'preview' ? (
              <div className="mx-auto">
                <div className="rounded-[4px] bs-border bs-shadow-md overflow-hidden bg-white">
                  <div className="flex items-center justify-between gap-3 border-b-2 border-bs-border bg-bs-surface px-4 py-2 text-xs text-bs-ink-muted">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full border border-bs-border bg-bs-secondary" />
                      <span className="h-2.5 w-2.5 rounded-full border border-bs-border bg-bs-accent" />
                      <span className="h-2.5 w-2.5 rounded-full border border-bs-border bg-bs-mint" />
                    </div>
                    <span className="font-mono truncate">
                      {draftSchema.site.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.blocksy.site
                    </span>
                    <span className="shrink-0 font-mono text-[11px] uppercase">{viewport}</span>
                  </div>
                  <div className="overflow-x-auto bg-neutral-100">
                    <WebsiteRenderer
                      schema={draftSchema}
                      viewport={viewport}
                      selectedSectionId={inspectorMode === 'section' ? selectedSectionId : null}
                      onSelectSection={handleSelectSection}
                    />
                  </div>
                </div>
                <p className="mt-2.5 text-center text-[11px] font-medium text-bs-ink-muted">
                  Click any section on the canvas to inspect and edit it directly.
                </p>
              </div>
            ) : (
              <div className="mx-auto max-w-4xl">
                <Card padding="none" className="overflow-hidden bs-shadow-md">
                  <div className="flex items-center justify-between border-b-2 border-bs-border bg-bs-surface-muted px-4 py-2 text-xs font-mono font-bold text-bs-ink">
                    <span>website-schema.json</span>
                    <span>v{draftSchema.schemaVersion}</span>
                  </div>
                  <pre className="max-h-[70vh] overflow-auto bg-[#171717] p-5 font-mono text-xs leading-relaxed text-[#fdfbf6]">
                    <code>{formattedJson}</code>
                  </pre>
                </Card>
              </div>
            )}
          </div>
        </section>

        {/* Right Panel: Properties & Theme Inspector */}
        <aside className="flex min-h-0 flex-col bg-bs-surface lg:border-l-2 border-bs-border">
          {draftSchema ? (
            <PropertiesInspector
              schema={draftSchema}
              selectedSection={selectedSection}
              mode={inspectorMode}
              onModeChange={setInspectorMode}
              onUpdateSection={handleUpdateSection}
              onUpdateContent={handleUpdateContent}
              onUpdateItem={handleUpdateItem}
              onAddItem={handleAddItem}
              onRemoveItem={handleRemoveItem}
              onMoveItem={handleMoveItem}
              onUpdateSite={handleUpdateSite}
              onUpdateTheme={handleUpdateTheme}
              onRequestAiEdit={handleRequestAiEdit}
            />
          ) : (
            <div className="flex h-full min-h-[200px] items-center justify-center p-6 text-center">
              <div className="space-y-2 max-w-[220px]">
                <p className="font-display text-sm font-bold text-bs-ink">Inspector ready</p>
                <p className="text-xs leading-relaxed text-bs-ink-muted">
                  Generate a website or start from a blank template to edit sections, copy, buttons, and theme colors here.
                </p>
              </div>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}
