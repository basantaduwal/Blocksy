import type { WebsiteSchema } from '@/src/types/website';

/**
 * Modular AI provider interface.
 * Keeps website generation and editing decoupled from any specific LLM vendor
 * so Gemini, OpenAI, or Anthropic adapters can be registered interchangeably.
 */

export type AIProviderId = 'gemini' | 'openai' | 'anthropic';

export interface GenerateWebsiteInput {
  prompt: string;
  preferredStyle?: string;
}

export interface EditWebsiteInput {
  currentSchema: WebsiteSchema;
  instruction: string;
  targetSectionId?: string;
}

export interface AIProviderResult {
  schema: WebsiteSchema;
  provider: AIProviderId;
  summary: string;
}

export interface WebsiteAIProvider {
  readonly id: AIProviderId;
  readonly displayName: string;
  generateWebsite(input: GenerateWebsiteInput): Promise<AIProviderResult>;
  editWebsite(input: EditWebsiteInput): Promise<AIProviderResult>;
}
