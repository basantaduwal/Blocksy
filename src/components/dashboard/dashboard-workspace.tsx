'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  FolderKanban,
  LayoutGrid,
  List,
  LogOut,
  Menu,
  Palette,
  Plus,
  Search,
  Settings,
  Tag,
  X,
} from 'lucide-react';
import { Alert, BlocksyLogo, Button, Card, Input, Select, ThemeToggle } from '@/src/components/ui';
import { useAuth } from '@/src/components/auth/auth-provider';
import {
  createProjectApi,
  deleteProjectApi,
  duplicateProjectApi,
  listProjectsApi,
  updateProjectApi,
} from '@/src/lib/projects/api';
import {
  buildDuplicateProjectName,
  filterAndSortProjects,
  getProjectCounts,
  SAMPLE_PREVIEW_PROJECTS,
  suggestProjectNameFromPrompt,
  type ProjectSortOption,
  type ProjectStatusFilter,
  type ProjectViewMode,
} from '@/src/lib/utils/projects';
import { useThemeSync } from '@/src/hooks/use-theme';
import { useUIStore } from '@/src/stores/ui-store';
import type { ProjectRow } from '@/src/types/database';
import { DashboardProfilePanel } from './dashboard-profile-panel';
import { DeleteProjectDialog } from './delete-project-dialog';
import { ProjectGridCard, ProjectListRow } from './project-card';
import { ProjectFormDialog, type ProjectFormValues } from './project-form-dialog';

export interface DashboardWorkspaceProps {
  mode: 'live' | 'preview';
  onExitPreview?: () => void;
}

const SORT_OPTIONS: { value: ProjectSortOption; label: string }[] = [
  { value: 'updated_desc', label: 'Recently updated' },
  { value: 'created_desc', label: 'Newest created' },
  { value: 'name_asc', label: 'Name (A–Z)' },
];

const STATUS_TABS: { id: ProjectStatusFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'draft', label: 'Draft' },
  { id: 'published', label: 'Published' },
  { id: 'archived', label: 'Archived' },
];

export function DashboardWorkspace({ mode, onExitPreview }: DashboardWorkspaceProps) {
  useThemeSync();
  const isPreview = mode === 'preview';
  const { user, session, signOut } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPrompt = searchParams.get('prompt') ?? '';

  const [activeNav, setActiveNav] = useState<'projects' | 'settings'>('projects');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [projects, setProjects] = useState<ProjectRow[]>(() =>
    isPreview ? [...SAMPLE_PREVIEW_PROJECTS] : []
  );
  const [loading, setLoading] = useState(!isPreview);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const hydrated = useUIStore((s) => s.hydrated);
  const defaultProjectSort = useUIStore((s) => s.defaultProjectSort);
  const defaultProjectView = useUIStore((s) => s.defaultProjectView);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatusFilter>('all');
  const [sortOption, setSortOption] = useState<ProjectSortOption>('updated_desc');
  const [viewMode, setViewMode] = useState<ProjectViewMode>('grid');
  const [prefsApplied, setPrefsApplied] = useState(false);

  useEffect(() => {
    if (hydrated && !prefsApplied) {
      setSortOption(defaultProjectSort);
      setViewMode(defaultProjectView);
      setPrefsApplied(true);
    }
  }, [hydrated, prefsApplied, defaultProjectSort, defaultProjectView]);

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingProject, setEditingProject] = useState<ProjectRow | null>(null);
  const [prefillName, setPrefillName] = useState('');
  const [prefillDescription, setPrefillDescription] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ProjectRow | null>(null);

  const loadProjects = useCallback(async () => {
    if (isPreview) return;
    if (!session?.access_token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(null);
    try {
      const items = await listProjectsApi(session.access_token);
      setProjects(items);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load your projects.');
    } finally {
      setLoading(false);
    }
  }, [isPreview, session?.access_token]);

  useEffect(() => {
    if (!isPreview) {
      void loadProjects();
    }
  }, [isPreview, loadProjects]);

  const counts = useMemo(() => getProjectCounts(projects), [projects]);

  const visibleProjects = useMemo(
    () =>
      filterAndSortProjects(projects, {
        search,
        status: statusFilter,
        sort: sortOption,
      }),
    [projects, search, statusFilter, sortOption]
  );

  const hasActiveFilters = search.trim().length > 0 || statusFilter !== 'all';

  const openCreateDialog = (prompt?: string) => {
    setFormMode('create');
    setEditingProject(null);
    if (prompt) {
      setPrefillName(suggestProjectNameFromPrompt(prompt));
      setPrefillDescription(prompt.slice(0, 500));
    } else {
      setPrefillName('');
      setPrefillDescription('');
    }
    setFormOpen(true);
  };

  const openEditDialog = (project: ProjectRow) => {
    setFormMode('edit');
    setEditingProject(project);
    setPrefillName('');
    setPrefillDescription('');
    setFormOpen(true);
  };

  const handleSaveProject = async (values: ProjectFormValues) => {
    setActionError(null);
    const nowIso = new Date().toISOString();

    if (formMode === 'create') {
      if (isPreview) {
        const next: ProjectRow = {
          id: crypto.randomUUID(),
          user_id: 'preview',
          name: values.name,
          description: values.description || null,
          status: 'draft',
          thumbnail_url: null,
          current_version_id: null,
          created_at: nowIso,
          updated_at: nowIso,
        };
        setProjects((prev) => [next, ...prev]);
        return;
      }

      if (!session?.access_token) {
        throw new Error('Your session expired. Please sign in again.');
      }
      const created = await createProjectApi(session.access_token, {
        name: values.name,
        description: values.description,
        status: 'draft',
      });
      setProjects((prev) => [created, ...prev]);
      if (initialPrompt && prefillDescription) {
        router.push(`/projects/${created.id}?prompt=${encodeURIComponent(prefillDescription)}`);
      }
      return;
    }

    if (!editingProject) return;

    if (isPreview) {
      setProjects((prev) =>
        prev.map((item) =>
          item.id === editingProject.id
            ? {
                ...item,
                name: values.name,
                description: values.description || null,
                status: values.status,
                updated_at: nowIso,
              }
            : item
        )
      );
      return;
    }

    if (!session?.access_token) {
      throw new Error('Your session expired. Please sign in again.');
    }
    const updated = await updateProjectApi(session.access_token, editingProject.id, {
      name: values.name,
      description: values.description,
      status: values.status,
    });
    setProjects((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  const handleDuplicate = async (project: ProjectRow) => {
    setActionError(null);
    setBusyId(project.id);
    try {
      if (isPreview) {
        const nowIso = new Date().toISOString();
        const copy: ProjectRow = {
          ...project,
          id: crypto.randomUUID(),
          name: buildDuplicateProjectName(project.name),
          status: 'draft',
          created_at: nowIso,
          updated_at: nowIso,
        };
        setProjects((prev) => [copy, ...prev]);
        return;
      }

      if (!session?.access_token) {
        setActionError('Your session expired. Please sign in again.');
        return;
      }
      const copy = await duplicateProjectApi(session.access_token, project.id);
      setProjects((prev) => [copy, ...prev]);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to duplicate project.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async (project: ProjectRow) => {
    setActionError(null);
    setBusyId(project.id);
    try {
      if (isPreview) {
        setProjects((prev) => prev.filter((item) => item.id !== project.id));
        return;
      }

      if (!session?.access_token) {
        throw new Error('Your session expired. Please sign in again.');
      }
      await deleteProjectApi(session.access_token, project.id);
      setProjects((prev) => prev.filter((item) => item.id !== project.id));
    } finally {
      setBusyId(null);
    }
  };

  const handleSignOut = async () => {
    if (isPreview) {
      onExitPreview?.();
      return;
    }
    await signOut();
    router.replace('/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-16 items-center justify-between border-b-2 border-bs-border px-5">
          <Link
            href="/"
            className="inline-flex items-center shrink-0 rounded-[4px]"
            aria-label="Blocksy home"
          >
            <BlocksyLogo size="md" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] text-bs-ink hover:bg-bs-surface-muted lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-1 p-3">
          <button
            type="button"
            onClick={() => {
              setActiveNav('projects');
              setMobileNavOpen(false);
            }}
            className={`flex w-full cursor-pointer items-center justify-between rounded-[4px] border-2 px-3 py-2 text-sm font-bold transition-colors ${
              activeNav === 'projects'
                ? 'border-bs-border bg-bs-accent text-bs-accent-ink bs-shadow-sm'
                : 'border-transparent text-bs-ink-muted hover:bg-bs-surface-muted hover:text-bs-ink'
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <FolderKanban className="h-4 w-4" aria-hidden="true" />
              Projects
            </span>
            <span className="font-mono text-xs tabular-nums">{counts.all}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveNav('settings');
              setMobileNavOpen(false);
            }}
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-[4px] border-2 px-3 py-2 text-sm font-bold transition-colors ${
              activeNav === 'settings'
                ? 'border-bs-border bg-bs-accent text-bs-accent-ink bs-shadow-sm'
                : 'border-transparent text-bs-ink-muted hover:bg-bs-surface-muted hover:text-bs-ink'
            }`}
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            Settings
          </button>

          <div className="my-3 border-t-2 border-bs-border/40" />

          <Link
            href="/pricing"
            className="flex items-center gap-2.5 rounded-[4px] px-3 py-2 text-sm font-semibold text-bs-ink-muted transition-colors hover:bg-bs-surface-muted hover:text-bs-ink"
          >
            <Tag className="h-4 w-4" aria-hidden="true" />
            Pricing
          </Link>
          <Link
            href="/design-system"
            className="flex items-center gap-2.5 rounded-[4px] px-3 py-2 text-sm font-semibold text-bs-ink-muted transition-colors hover:bg-bs-surface-muted hover:text-bs-ink"
          >
            <Palette className="h-4 w-4" aria-hidden="true" />
            Design System
          </Link>
        </nav>
      </div>

      <div className="border-t-2 border-bs-border p-4 space-y-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-bs-ink">
            {isPreview
              ? 'Local Preview'
              : typeof user?.user_metadata?.full_name === 'string' && user.user_metadata.full_name
                ? user.user_metadata.full_name
                : 'Blocksy Creator'}
          </p>
          <p className="truncate text-xs text-bs-ink-muted">
            {isPreview ? 'Sample workspace data' : user?.email}
          </p>
        </div>
        <Button variant="outline" size="sm" className="w-full" onClick={handleSignOut}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {isPreview ? 'Exit Preview' : 'Log out'}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bs-canvas text-bs-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-60 lg:shrink-0 border-r-2 border-bs-border bg-bs-surface sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 border-r-2 border-bs-border bg-bs-surface">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b-2 border-bs-border bg-bs-surface px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="surface"
              size="sm"
              className="h-9 w-9 p-0 lg:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </Button>
            <p className="truncate font-display text-sm font-bold text-bs-ink-muted">
              Workspace <span aria-hidden="true" className="mx-1.5">/</span>
              <span className="text-bs-ink">
                {activeNav === 'projects' ? 'Projects' : 'Settings'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            {activeNav === 'projects' ? (
              <Button variant="primary" size="sm" onClick={() => openCreateDialog()}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                New Website
              </Button>
            ) : null}
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
          {isPreview ? (
            <Alert variant="warning" title="Local preview mode · sample data">
              You are viewing the Phase 3 dashboard layout with local sample projects. Connect{' '}
              <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
              <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to sign in
              and save projects to your private database.
            </Alert>
          ) : null}

          {activeNav === 'settings' ? (
            <>
              <div className="border-b-2 border-bs-border pb-5">
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-bs-ink">
                  Settings
                </h1>
                <p className="mt-1 text-sm text-bs-ink-muted">
                  Manage your account profile and workspace preferences.
                </p>
              </div>
              <DashboardProfilePanel
                mode={mode}
                projects={projects}
                onSignOut={handleSignOut}
              />
            </>
          ) : (
            <>
              {/* Heading Row + Summary Strip */}
              <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-bs-border pb-5">
                <div>
                  <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-bs-ink">
                    Your websites
                  </h1>
                  <p className="mt-1 text-sm text-bs-ink-muted">
                    Create, organize, and manage your Blocksy projects before editing and export.
                  </p>
                </div>

                <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                  <div className="flex items-baseline gap-2">
                    <dt className="text-bs-ink-muted">Total</dt>
                    <dd className="font-mono text-base font-bold tabular-nums text-bs-ink">
                      {counts.all}
                    </dd>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <dt className="text-bs-ink-muted">Published</dt>
                    <dd className="font-mono text-base font-bold tabular-nums text-bs-ink">
                      {counts.published}
                    </dd>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <dt className="text-bs-ink-muted">Drafts</dt>
                    <dd className="font-mono text-base font-bold tabular-nums text-bs-ink">
                      {counts.draft}
                    </dd>
                  </div>
                </dl>
              </div>

              {initialPrompt ? (
                <Alert variant="info" title="Website prompt ready">
                  <div className="mt-1 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm">{initialPrompt}</p>
                    <Button
                      variant="primary"
                      size="sm"
                      className="shrink-0"
                      onClick={() => openCreateDialog(initialPrompt)}
                    >
                      Create from prompt
                    </Button>
                  </div>
                </Alert>
              ) : null}

              {actionError ? <Alert variant="danger" title={actionError} /> : null}

              {/* Toolbar: Search, Status Filters, Sort, View Switcher */}
              <div className="space-y-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                  <div className="w-full md:max-w-sm">
                    <label htmlFor="project-search" className="sr-only">
                      Search projects
                    </label>
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bs-ink-muted"
                        aria-hidden="true"
                      />
                      <Input
                        id="project-search"
                        type="search"
                        placeholder="Search projects by name or description…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="w-44">
                      <label htmlFor="project-sort" className="sr-only">
                        Sort projects
                      </label>
                      <Select
                        id="project-sort"
                        options={SORT_OPTIONS}
                        value={sortOption}
                        onChange={(e) => setSortOption(e.target.value as ProjectSortOption)}
                      />
                    </div>

                    <div
                      role="group"
                      aria-label="Project layout view"
                      className="inline-flex rounded-[4px] bs-border bg-bs-surface p-0.5 bs-shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => setViewMode('grid')}
                        aria-pressed={viewMode === 'grid'}
                        aria-label="Grid view"
                        className={`inline-flex h-8 w-9 cursor-pointer items-center justify-center rounded-[2px] transition-colors ${
                          viewMode === 'grid'
                            ? 'bg-bs-ink text-bs-canvas'
                            : 'text-bs-ink-muted hover:text-bs-ink'
                        }`}
                      >
                        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('list')}
                        aria-pressed={viewMode === 'list'}
                        aria-label="List view"
                        className={`inline-flex h-8 w-9 cursor-pointer items-center justify-center rounded-[2px] transition-colors ${
                          viewMode === 'list'
                            ? 'bg-bs-ink text-bs-canvas'
                            : 'text-bs-ink-muted hover:text-bs-ink'
                        }`}
                      >
                        <List className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Status Filter Bar */}
                <div
                  role="group"
                  aria-label="Filter projects by status"
                  className="flex flex-wrap items-center gap-2"
                >
                  {STATUS_TABS.map((tab) => {
                    const active = statusFilter === tab.id;
                    const count = counts[tab.id];
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id)}
                        aria-pressed={active}
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-[4px] border-2 px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'border-bs-border bg-bs-ink text-bs-canvas'
                            : 'border-bs-border bg-bs-surface text-bs-ink hover:bg-bs-surface-muted'
                        }`}
                      >
                        {tab.label}
                        <span className="font-mono tabular-nums opacity-80">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Project Content States */}
              {loading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
                  {[0, 1, 2].map((idx) => (
                    <Card key={idx} padding="none" className="overflow-hidden">
                      <div className="aspect-[16/10] w-full animate-pulse border-b-2 border-bs-border bg-bs-surface-muted" />
                      <div className="space-y-3 p-5">
                        <div className="h-3 w-24 animate-pulse bg-bs-surface-muted" />
                        <div className="h-5 w-3/4 animate-pulse bg-bs-surface-muted" />
                        <div className="h-4 w-full animate-pulse bg-bs-surface-muted" />
                      </div>
                    </Card>
                  ))}
                </div>
              ) : loadError ? (
                <Alert variant="danger" title={loadError}>
                  <Button
                    variant="surface"
                    size="sm"
                    className="mt-3"
                    onClick={() => void loadProjects()}
                  >
                    Try again
                  </Button>
                </Alert>
              ) : visibleProjects.length === 0 ? (
                <Card variant="muted" padding="lg" className="text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[4px] bs-border bg-bs-accent">
                    <FolderKanban className="h-6 w-6 text-bs-accent-ink" aria-hidden="true" />
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-extrabold text-bs-ink">
                    {hasActiveFilters ? 'No matching projects' : 'Create your first website'}
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm text-bs-ink-muted">
                    {hasActiveFilters
                      ? 'Try adjusting your search query or switching back to all project statuses.'
                      : 'Start a new project to organize your website brief, versions, and future AI generations.'}
                  </p>
                  <div className="mt-5 flex justify-center gap-3">
                    {hasActiveFilters ? (
                      <Button
                        variant="surface"
                        onClick={() => {
                          setSearch('');
                          setStatusFilter('all');
                        }}
                      >
                        Clear filters
                      </Button>
                    ) : (
                      <Button variant="primary" onClick={() => openCreateDialog()}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        New Website
                      </Button>
                    )}
                  </div>
                </Card>
              ) : viewMode === 'grid' ? (
                <div
                  data-testid="projects-grid"
                  className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 items-stretch"
                >
                  {visibleProjects.map((project) => (
                    <ProjectGridCard
                      key={project.id}
                      project={project}
                      isBusy={busyId === project.id}
                      onRename={openEditDialog}
                      onDuplicate={handleDuplicate}
                      onDelete={setDeleteTarget}
                      previewMode={isPreview}
                    />
                  ))}
                </div>
              ) : (
                <Card padding="none" className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table data-testid="projects-table" className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b-2 border-bs-border bg-bs-surface-muted text-xs font-bold text-bs-ink">
                          <th scope="col" className="px-4 py-3">
                            Project
                          </th>
                          <th scope="col" className="px-4 py-3 whitespace-nowrap">
                            Status
                          </th>
                          <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">
                            Updated
                          </th>
                          <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleProjects.map((project) => (
                          <ProjectListRow
                            key={project.id}
                            project={project}
                            isBusy={busyId === project.id}
                            onRename={openEditDialog}
                            onDuplicate={handleDuplicate}
                            onDelete={setDeleteTarget}
                            previewMode={isPreview}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </>
          )}
        </main>
      </div>

      <ProjectFormDialog
        open={formOpen}
        mode={formMode}
        initialProject={editingProject}
        initialName={prefillName}
        initialDescription={prefillDescription}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSaveProject}
      />

      <DeleteProjectDialog
        project={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
