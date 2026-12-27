import type { ProjectRow, ProjectStatus } from '@/src/types/database';

export type ProjectStatusFilter = 'all' | ProjectStatus;
export type ProjectSortOption = 'updated_desc' | 'created_desc' | 'name_asc';
export type ProjectViewMode = 'grid' | 'list';

export interface ProjectFilterState {
  search: string;
  status: ProjectStatusFilter;
  sort: ProjectSortOption;
}

export interface ProjectCounts {
  all: number;
  draft: number;
  published: number;
  archived: number;
}

export function getProjectCounts(projects: readonly ProjectRow[]): ProjectCounts {
  return projects.reduce<ProjectCounts>(
    (acc, project) => {
      acc.all += 1;
      if (project.status === 'draft') acc.draft += 1;
      else if (project.status === 'published') acc.published += 1;
      else if (project.status === 'archived') acc.archived += 1;
      return acc;
    },
    { all: 0, draft: 0, published: 0, archived: 0 }
  );
}

export function filterAndSortProjects(
  projects: readonly ProjectRow[],
  state: ProjectFilterState
): ProjectRow[] {
  const query = state.search.trim().toLowerCase();

  const filtered = projects.filter((project) => {
    if (state.status !== 'all' && project.status !== state.status) {
      return false;
    }
    if (!query) return true;
    const nameMatch = project.name.toLowerCase().includes(query);
    const descriptionMatch = (project.description ?? '').toLowerCase().includes(query);
    return nameMatch || descriptionMatch;
  });

  return [...filtered].sort((a, b) => {
    if (state.sort === 'name_asc') {
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    }
    if (state.sort === 'created_desc') {
      return Date.parse(b.created_at) - Date.parse(a.created_at);
    }
    return Date.parse(b.updated_at) - Date.parse(a.updated_at);
  });
}

export function buildDuplicateProjectName(sourceName: string): string {
  const trimmed = sourceName.trim();
  const suffix = ' (Copy)';
  const maxBaseLength = 120 - suffix.length;
  const base = trimmed.length > maxBaseLength ? trimmed.slice(0, maxBaseLength).trimEnd() : trimmed;
  return `${base}${suffix}`;
}

export function formatProjectStatusLabel(status: ProjectStatus): string {
  switch (status) {
    case 'published':
      return 'Published';
    case 'archived':
      return 'Archived';
    default:
      return 'Draft';
  }
}

export function suggestProjectNameFromPrompt(prompt: string): string {
  const cleaned = prompt
    .replace(/^(create|build|design|make)\s+(a|an|the)\s+/i, '')
    .trim();
  if (!cleaned) return 'Untitled Website';
  const words = cleaned.split(/\s+/).slice(0, 4).join(' ');
  const trimmed = words.replace(/[.,;:!?]+$/, '');
  const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  return capitalized.length >= 2 ? capitalized.slice(0, 80) : 'Untitled Website';
}

export const SAMPLE_PREVIEW_PROJECTS: readonly ProjectRow[] = [
  {
    id: '00000000-0000-4000-8000-000000000101',
    user_id: 'preview',
    name: 'Nordic Frame Portfolio',
    description:
      'Minimal architectural photography portfolio with gallery grid, client testimonials, and booking form.',
    status: 'published',
    thumbnail_url: '/images/example-portfolio.jpg',
    current_version_id: null,
    created_at: '2026-12-10T10:00:00.000Z',
    updated_at: '2026-12-26T14:30:00.000Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000102',
    user_id: 'preview',
    name: 'Hearth & Bean Roastery',
    description:
      'Warm coffee roastery storefront featuring seasonal roast stories, menu highlights, and cafe hours.',
    status: 'draft',
    thumbnail_url: '/images/example-roastery.jpg',
    current_version_id: null,
    created_at: '2026-12-15T09:15:00.000Z',
    updated_at: '2026-12-25T18:45:00.000Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000103',
    user_id: 'preview',
    name: 'Relay Grid Launch Page',
    description:
      'Product launch website for a developer workflow tool with interactive feature breakdown and pricing.',
    status: 'draft',
    thumbnail_url: '/images/example-saas.jpg',
    current_version_id: null,
    created_at: '2026-12-18T11:20:00.000Z',
    updated_at: '2026-12-24T08:10:00.000Z',
  },
  {
    id: '00000000-0000-4000-8000-000000000104',
    user_id: 'preview',
    name: 'Atelier Kibo Archive',
    description: 'Older seasonal campaign site archived after launching the main studio showcase.',
    status: 'archived',
    thumbnail_url: null,
    current_version_id: null,
    created_at: '2026-11-04T15:00:00.000Z',
    updated_at: '2026-11-28T12:00:00.000Z',
  },
];
