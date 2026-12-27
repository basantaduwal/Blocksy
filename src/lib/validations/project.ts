import { z } from 'zod';
import type { ProjectStatus } from '@/src/types/database';

export const PROJECT_STATUSES = ['draft', 'published', 'archived'] as const satisfies readonly ProjectStatus[];

export const projectStatusSchema = z.enum(PROJECT_STATUSES);

export const projectIdSchema = z.string().uuid('Invalid project identifier.');

export function isSafeThumbnailUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const projectNameSchema = z
  .string()
  .trim()
  .min(2, 'Enter a project name of at least 2 characters.')
  .max(120, 'Project name must be 120 characters or fewer.');

export const projectDescriptionSchema = z
  .string()
  .trim()
  .max(500, 'Description must be 500 characters or fewer.');

export const createProjectSchema = z.object({
  name: projectNameSchema,
  description: projectDescriptionSchema.optional().default(''),
  status: projectStatusSchema.optional().default('draft'),
  thumbnailUrl: z
    .string()
    .trim()
    .max(500, 'Thumbnail URL is too long.')
    .refine(isSafeThumbnailUrl, 'Thumbnail URL must be a relative path or http(s) URL.')
    .optional(),
});

export const updateProjectSchema = z
  .object({
    name: projectNameSchema.optional(),
    description: projectDescriptionSchema.optional(),
    status: projectStatusSchema.optional(),
    thumbnailUrl: z
      .string()
      .trim()
      .max(500, 'Thumbnail URL is too long.')
      .refine(isSafeThumbnailUrl, 'Thumbnail URL must be a relative path or http(s) URL.')
      .nullable()
      .optional(),
  })
  .refine(
    (data) =>
      data.name !== undefined ||
      data.description !== undefined ||
      data.status !== undefined ||
      data.thumbnailUrl !== undefined,
    { message: 'Provide at least one field to update.' }
  );

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
