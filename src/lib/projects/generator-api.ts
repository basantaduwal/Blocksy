import type { GenerationRow, ProjectRow, WebsiteVersionRow } from '@/src/types/database';
import type { WebsiteSchema, WebsiteThemeStyle } from '@/src/types/website';

export type GenerationSummaryRow = Omit<GenerationRow, 'response'>;

export interface ProjectWorkspacePayload {
  project: ProjectRow;
  versions: WebsiteVersionRow[];
  generations: GenerationSummaryRow[];
}

export interface GenerateWebsiteResponse {
  version: WebsiteVersionRow;
  generation: GenerationRow;
  schema: WebsiteSchema;
  summary: string;
  provider: 'gemini' | 'openai' | 'anthropic';
}

async function parseErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const json = (await response.json()) as { error?: unknown };
    if (typeof json.error === 'string' && json.error.trim()) {
      return json.error;
    }
  } catch {
    // Use fallback when body is not JSON.
  }
  return fallback;
}

export async function getProjectWorkspaceApi(
  accessToken: string,
  projectId: string
): Promise<ProjectWorkspacePayload> {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/versions`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to load project workspace.'));
  }
  return (await res.json()) as ProjectWorkspacePayload;
}

export async function generateWebsiteApi(
  accessToken: string,
  projectId: string,
  payload: { prompt: string; preferredStyle?: WebsiteThemeStyle }
): Promise<GenerateWebsiteResponse> {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/generate`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to generate website right now.'));
  }
  return (await res.json()) as GenerateWebsiteResponse;
}

export async function saveWebsiteVersionApi(
  accessToken: string,
  projectId: string,
  schema: WebsiteSchema
): Promise<WebsiteVersionRow> {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/versions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ schema }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to save website version right now.'));
  }
  const data = (await res.json()) as { version: WebsiteVersionRow };
  return data.version;
}
