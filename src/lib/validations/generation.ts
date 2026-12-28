import { z } from 'zod';
import { promptInputSchema, websiteThemeStyleSchema } from './website';

export const generateWebsiteRequestSchema = z.object({
  prompt: promptInputSchema,
  preferredStyle: websiteThemeStyleSchema.optional(),
});

export type GenerateWebsiteRequestInput = z.infer<typeof generateWebsiteRequestSchema>;
