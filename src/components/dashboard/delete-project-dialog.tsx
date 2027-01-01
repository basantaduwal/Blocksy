'use client';

import { useState } from 'react';
import { Alert, Button, Dialog } from '@/src/components/ui';
import type { ProjectRow } from '@/src/types/database';

export interface DeleteProjectDialogProps {
  project: ProjectRow | null;
  onClose: () => void;
  onConfirm: (project: ProjectRow) => Promise<void>;
}

export function DeleteProjectDialog({ project, onClose, onConfirm }: DeleteProjectDialogProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!project) return;
    setError(null);
    setDeleting(true);
    try {
      await onConfirm(project);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog
      open={Boolean(project)}
      onClose={() => {
        if (!deleting) {
          setError(null);
          onClose();
        }
      }}
      title="Delete project"
      description={
        project
          ? `Permanently delete “${project.name}” and its saved history? This cannot be undone.`
          : undefined
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={deleting}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirm}
            isLoading={deleting}
            loadingLabel="Deleting…"
          >
            Delete project
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-sm leading-relaxed text-bs-ink-muted">
        <p>
          If you only want to hide this website from active work, cancel and change its status to{' '}
          <strong className="text-bs-ink">Archived</strong> instead.
        </p>
        {error ? <Alert variant="danger" title={error} /> : null}
      </div>
    </Dialog>
  );
}
