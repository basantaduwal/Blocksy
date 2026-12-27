'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Alert, Button, Dialog, Input, Select, Textarea } from '@/src/components/ui';
import {
  createProjectSchema,
  PROJECT_STATUSES,
  updateProjectSchema,
} from '@/src/lib/validations/project';
import { formatProjectStatusLabel } from '@/src/lib/utils/projects';
import type { ProjectRow, ProjectStatus } from '@/src/types/database';

export interface ProjectFormValues {
  name: string;
  description: string;
  status: ProjectStatus;
}

export interface ProjectFormDialogProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialProject?: ProjectRow | null;
  initialName?: string;
  initialDescription?: string;
  onClose: () => void;
  onSubmit: (values: ProjectFormValues) => Promise<void>;
}

const statusOptions = PROJECT_STATUSES.map((status) => ({
  value: status,
  label: formatProjectStatusLabel(status),
}));

export function ProjectFormDialog({
  open,
  mode,
  initialProject,
  initialName = '',
  initialDescription = '',
  onClose,
  onSubmit,
}: ProjectFormDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<ProjectStatus>('draft');
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; description?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialProject) {
      setName(initialProject.name);
      setDescription(initialProject.description ?? '');
      setStatus(initialProject.status);
    } else {
      setName(initialName);
      setDescription(initialDescription);
      setStatus('draft');
    }
    setFieldErrors({});
    setSubmitError(null);
    setSubmitting(false);
  }, [open, mode, initialProject, initialName, initialDescription]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);

    const schema = mode === 'create' ? createProjectSchema : updateProjectSchema;
    const parsed = schema.safeParse({ name, description, status });
    if (!parsed.success) {
      const nextErrors: { name?: string; description?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === 'name' && !nextErrors.name) nextErrors.name = issue.message;
        if (key === 'description' && !nextErrors.description) nextErrors.description = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        status,
      });
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={mode === 'create' ? 'New website project' : 'Edit project details'}
      description={
        mode === 'create'
          ? 'Give your website a clear name and optional brief before launching the editor.'
          : 'Update the name, description, or status for this project.'
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="project-form"
            variant="primary"
            isLoading={submitting}
            loadingLabel={mode === 'create' ? 'Creating…' : 'Saving…'}
          >
            {mode === 'create' ? 'Create project' : 'Save changes'}
          </Button>
        </>
      }
    >
      <form id="project-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Project name"
          placeholder="e.g., Studio Portfolio"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
          }}
          error={fieldErrors.name}
          required
          autoFocus
        />

        <Textarea
          label="Description"
          placeholder="Briefly describe the audience, sections, or goal for this website."
          rows={3}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            if (fieldErrors.description) {
              setFieldErrors((prev) => ({ ...prev, description: undefined }));
            }
          }}
          error={fieldErrors.description}
        />

        {mode === 'edit' ? (
          <Select
            label="Status"
            options={statusOptions}
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus)}
          />
        ) : null}

        {submitError ? <Alert variant="danger" title={submitError} /> : null}
      </form>
    </Dialog>
  );
}
