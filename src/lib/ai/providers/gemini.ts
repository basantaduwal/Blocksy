import { validateWebsitePayload } from '@/src/lib/validations/website';
import { getGeminiClient } from '../gemini-client';
import {
  buildWebsiteEditSystemPrompt,
  buildWebsiteGenerationSystemPrompt,
  buildWebsiteGenerationUserPrompt,
  buildWebsiteRepairPrompt,
  extractJsonPayload,
  summarizeWebsiteDiff,
  summarizeWebsiteResult,
  WEBSITE_RESPONSE_JSON_SCHEMA,
} from '../schema';
import type {
  AIProviderResult,
  EditWebsiteInput,
  GenerateWebsiteInput,
  WebsiteAIProvider,
} from '../types';

export const DEFAULT_GEMINI_MODEL = 'gemini-helium';
const MAX_TRANSIENT_RETRIES = 2;

export class GeminiGenerationError extends Error {
  readonly status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = 'GeminiGenerationError';
    this.status = status;
  }
}

function getErrorStatus(error: unknown): number | undefined {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = (error as { status?: unknown }).status;
    if (typeof status === 'number') return status;
  }
  const msg = error instanceof Error ? error.message : String(error ?? '');
  if (/\b429\b|RESOURCE_EXHAUSTED/i.test(msg)) return 429;
  if (/\b403\b|PERMISSION_DENIED/i.test(msg)) return 403;
  if (/\b401\b|UNAUTHENTICATED/i.test(msg)) return 401;
  if (/API_KEY_INVALID|\b400\b/i.test(msg)) return 400;
  if (/\b404\b|NOT_FOUND/i.test(msg)) return 404;
  if (/\b503\b|\b502\b|\b500\b|UNAVAILABLE|INTERNAL/i.test(msg)) return 503;
  return undefined;
}

function isRetryableStatus(status: number | undefined): boolean {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

function mapGeminiError(error: unknown): GeminiGenerationError {
  if (error instanceof GeminiGenerationError) return error;

  const status = getErrorStatus(error);
  const raw = error instanceof Error ? error.message : '';

  if (status === 401 || status === 403 || /API_KEY_INVALID/i.test(raw)) {
    return new GeminiGenerationError(
      'The Gemini API key was rejected. Please verify your key in Settings > Secrets and try again.',
      503
    );
  }
  if (status === 429) {
    return new GeminiGenerationError(
      'Gemini rate limit reached. Please wait a moment and try again, or check your quota in Settings > Secrets.',
      429
    );
  }
  if (status === 404) {
    return new GeminiGenerationError(
      'The configured Gemini model could not be reached right now.',
      502
    );
  }
  if (status && status >= 500) {
    return new GeminiGenerationError(
      'Gemini is temporarily unavailable. Please try generating again in a moment.',
      503
    );
  }
  return new GeminiGenerationError(
    raw || 'Unable to generate website content right now. Please try again.',
    502
  );
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function runStructuredInteraction(
  systemInstruction: string,
  userPrompt: string
): Promise<string> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new GeminiGenerationError(
      'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to generate websites.',
      503
    );
  }

  let lastError: unknown;
  for (let attempt = 0; attempt <= MAX_TRANSIENT_RETRIES; attempt += 1) {
    try {
      const interaction = await ai.interactions.create({
        model: DEFAULT_GEMINI_MODEL,
        input: userPrompt,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: WEBSITE_RESPONSE_JSON_SCHEMA,
        },
      });

      const text = interaction.output_text?.trim();
      if (!text) {
        throw new GeminiGenerationError(
          'Gemini returned an empty response. Please refine your prompt and try again.',
          502
        );
      }
      return text;
    } catch (error) {
      lastError = error;
      if (error instanceof GeminiGenerationError) {
        throw error;
      }
      const status = getErrorStatus(error);
      if (attempt < MAX_TRANSIENT_RETRIES && isRetryableStatus(status)) {
        const delayMs = 600 * Math.pow(2, attempt);
        await sleep(delayMs);
        continue;
      }
      throw mapGeminiError(error);
    }
  }

  throw mapGeminiError(lastError);
}

async function generateAndValidate(
  systemInstruction: string,
  userPrompt: string,
  originalPrompt: string
): Promise<AIProviderResult> {
  const rawOutput = await runStructuredInteraction(systemInstruction, userPrompt);
  const firstPayload = extractJsonPayload(rawOutput);
  const firstCheck = validateWebsitePayload(firstPayload);

  if (firstCheck.ok) {
    return {
      schema: firstCheck.data,
      provider: 'gemini',
      summary: summarizeWebsiteResult(
        firstCheck.data.site.name,
        firstCheck.data.sections.length,
        firstCheck.data.theme.style
      ),
    };
  }

  // One targeted repair pass when Gemini's JSON fails strict Zod validation.
  const repairPrompt = buildWebsiteRepairPrompt(originalPrompt, firstPayload, firstCheck.errors);
  const repairedOutput = await runStructuredInteraction(systemInstruction, repairPrompt);
  const repairedPayload = extractJsonPayload(repairedOutput);
  const secondCheck = validateWebsitePayload(repairedPayload);

  if (secondCheck.ok) {
    return {
      schema: secondCheck.data,
      provider: 'gemini',
      summary: summarizeWebsiteResult(
        secondCheck.data.site.name,
        secondCheck.data.sections.length,
        secondCheck.data.theme.style
      ),
    };
  }

  throw new GeminiGenerationError(
    `Generated layout did not pass validation (${secondCheck.errors[0] ?? 'schema mismatch'}). Please try again with a clearer prompt.`,
    502
  );
}

export class GeminiWebsiteProvider implements WebsiteAIProvider {
  readonly id = 'gemini' as const;
  readonly displayName = 'Gemini';

  async generateWebsite(input: GenerateWebsiteInput): Promise<AIProviderResult> {
    const systemPrompt = buildWebsiteGenerationSystemPrompt();
    const userPrompt = buildWebsiteGenerationUserPrompt(input.prompt, input.preferredStyle);
    return generateAndValidate(systemPrompt, userPrompt, input.prompt);
  }

  async editWebsite(input: EditWebsiteInput): Promise<AIProviderResult> {
    const systemPrompt = buildWebsiteEditSystemPrompt();
    const targetHint = input.targetSectionId
      ? `\nFocus edits primarily on section id "${input.targetSectionId}".`
      : '';
    const userPrompt = [
      `Apply this edit instruction:${targetHint}`,
      input.instruction.trim(),
      '',
      'Current website JSON:',
      JSON.stringify(input.currentSchema),
    ].join('\n');

    const result = await generateAndValidate(systemPrompt, userPrompt, input.instruction);
    return {
      ...result,
      summary: summarizeWebsiteDiff(input.currentSchema, result.schema),
    };
  }
}
