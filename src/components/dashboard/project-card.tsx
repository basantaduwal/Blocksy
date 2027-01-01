'use client';

import Link from 'next/link';
import { ArrowUpRight, Copy, Pencil, Trash2 } from 'lucide-react';
import { Button, Card } from '@/src/components/ui';
import { formatRelativeDate } from '@/src/lib/utils/format';
import { formatProjectStatusLabel } from '@/src/lib/utils/projects';
import type { ProjectRow, ProjectStatus } from '@/src/types/database';
import { ProjectThumbnail } from './project-thumbnail';

const STATUS_DOT_CLASSES: Record<ProjectStatus, string> = {
  published: 'bg-bs-mint',
  draft: 'bg-bs-accent',
  archived: 'bg-bs-surface-muted',
};

export interface ProjectItemProps {
  project: ProjectRow;
  isBusy: boolean;
  onRename: (project: ProjectRow) => void;
  onDuplicate: (project: ProjectRow) => void;
  onDelete: (project: ProjectRow) => void;
  previewMode?: boolean;
}

function getProjectHref(project: ProjectRow, previewMode?: boolean): string {
  const base = `/projects/${encodeURIComponent(project.id)}`;
  return previewMode ? `${base}?preview=1&name=${encodeURIComponent(project.name)}` : base;
}

export function ProjectGridCard({
  project,
  isBusy,
  onRename,
  onDuplicate,
  onDelete,
  previewMode,
}: ProjectItemProps) {
  const statusLabel = formatProjectStatusLabel(project.status);

  return (
    <Card
      variant="default"
      padding="none"
      className="flex h-full flex-col overflow-hidden"
    >
      <Link
        href={getProjectHref(project, previewMode)}
        className="block focus-visible:outline-offset-[-3px]"
        aria-label={`Open ${project.name}`}
      >
        <ProjectThumbnail name={project.name} thumbnailUrl={project.thumbnail_url} />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-bs-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-2.5 w-2.5 border border-bs-border ${STATUS_DOT_CLASSES[project.status]}`}
                aria-hidden="true"
              />
              {statusLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {formatRelativeDate(project.updated_at)}
            </span>
          </div>

          <Link
            href={getProjectHref(project, previewMode)}
            className="mt-2 block font-display text-xl font-bold leading-snug text-bs-ink hover:underline underline-offset-4"
          >
            {project.name}
          </Link>

          <p className="mt-1.5 text-sm leading-relaxed text-bs-ink-muted">
            {project.description || 'No description added yet.'}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 border-t-2 border-bs-border pt-4">
          <Link href={getProjectHref(project, previewMode)} className="shrink-0">
            <Button variant="surface" size="sm">
              Open
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </Link>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              className="h-9 w-9 p-0"
              disabled={isBusy}
              onClick={() => onRename(project)}
              aria-label={`Rename ${project.name}`}
              title={`Rename ${project.name}`}
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-9 w-9 p-0"
              disabled={isBusy}
              onClick={() => onDuplicate(project)}
              aria-label={`Duplicate ${project.name}`}
              title={`Duplicate ${project.name}`}
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-9 w-9 p-0 text-bs-danger hover:bg-bs-danger-surface hover:text-bs-danger-ink"
              disabled={isBusy}
              onClick={() => onDelete(project)}
              aria-label={`Delete ${project.name}`}
              title={`Delete ${project.name}`}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function ProjectListRow({
  project,
  isBusy,
  onRename,
  onDuplicate,
  onDelete,
  previewMode,
}: ProjectItemProps) {
  const statusLabel = formatProjectStatusLabel(project.status);

  return (
    <tr className="border-b border-bs-border/40 last:border-b-0 transition-colors hover:bg-bs-surface-muted/60">
      <td className="px-4 py-3.5">
        <Link
          href={getProjectHref(project, previewMode)}
          className="font-display text-sm font-bold text-bs-ink hover:underline underline-offset-4"
        >
          {project.name}
        </Link>
        {project.description ? (
          <p className="mt-0.5 max-w-md truncate text-xs text-bs-ink-muted">
            {project.description}
          </p>
        ) : null}
      </td>
      <td className="px-4 py-3.5 text-xs font-medium text-bs-ink-muted whitespace-nowrap">
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`h-2.5 w-2.5 border border-bs-border ${STATUS_DOT_CLASSES[project.status]}`}
            aria-hidden="true"
          />
          {statusLabel}
        </span>
      </td>
      <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-bs-ink-muted whitespace-nowrap">
        {formatRelativeDate(project.updated_at)}
      </td>
      <td className="px-4 py-3.5 text-right whitespace-nowrap">
        <div className="inline-flex items-center justify-end gap-1">
          <Link href={getProjectHref(project, previewMode)}>
            <Button variant="surface" size="sm" className="h-8 px-2.5 text-xs">
              Open
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            disabled={isBusy}
            onClick={() => onRename(project)}
            aria-label={`Rename ${project.name}`}
            title={`Rename ${project.name}`}
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            disabled={isBusy}
            onClick={() => onDuplicate(project)}
            aria-label={`Duplicate ${project.name}`}
            title={`Duplicate ${project.name}`}
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-bs-danger hover:bg-bs-danger-surface hover:text-bs-danger-ink"
            disabled={isBusy}
            onClick={() => onDelete(project)}
            aria-label={`Delete ${project.name}`}
            title={`Delete ${project.name}`}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      </td>
    </tr>
  );
}
