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

export async function editWebsiteApi(
  accessToken: string,
  projectId: string,
  payload: {
    instruction: string;
    currentSchema: WebsiteSchema;
    targetSectionId?: string;
  }
): Promise<GenerateWebsiteResponse> {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/edit`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to apply AI edit right now.'));
  }
  return (await res.json()) as GenerateWebsiteResponse;
}

export interface RestoreVersionResponse {
  version: WebsiteVersionRow;
  restoredFromVersionNumber: number;
}

export async function restoreWebsiteVersionApi(
  accessToken: string,
  projectId: string,
  versionId: string
): Promise<RestoreVersionResponse> {
  const res = await fetch(
    `/api/projects/${encodeURIComponent(projectId)}/versions/${encodeURIComponent(versionId)}/restore`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to restore version right now.'));
  }
  return (await res.json()) as RestoreVersionResponse;
}

export async function exportWebsiteZipApi(
  accessToken: string,
  projectId: string,
  schema?: WebsiteSchema
): Promise<{ blob: Blob; filename: string }> {
  const res = await fetch(`/api/projects/${encodeURIComponent(projectId)}/export`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: schema ? JSON.stringify({ schema }) : undefined,
  });

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to export ZIP right now.'));
  }

  const disposition = res.headers.get('content-disposition') ?? '';
  const match = /filename="([^"]+\.zip)"/i.exec(disposition);
  const filename = match?.[1]?.replace(/[^a-zA-Z0-9._-]/g, '') || 'blocksy-website-site.zip';
  const blob = await res.blob();
  return { blob, filename };
}


