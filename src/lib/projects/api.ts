import type { ProjectRow, ProjectStatus } from '@/src/types/database';

export interface CreateProjectPayload {
  name: string;
  description?: string;
  status?: ProjectStatus;
}

export interface UpdateProjectPayload {
  name?: string;
  description?: string;
  status?: ProjectStatus;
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

function authHeaders(accessToken: string): HeadersInit {
  return {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  };
}

export async function listProjectsApi(accessToken: string): Promise<ProjectRow[]> {
  const res = await fetch('/api/projects', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to load projects.'));
  }
  const data = (await res.json()) as { projects: ProjectRow[] };
  return data.projects;
}

export async function getProjectApi(accessToken: string, id: string): Promise<ProjectRow> {
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to load project.'));
  }
  const data = (await res.json()) as { project: ProjectRow };
  return data.project;
}

export async function createProjectApi(
  accessToken: string,
  payload: CreateProjectPayload
): Promise<ProjectRow> {
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: authHeaders(accessToken),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to create project.'));
  }
  const data = (await res.json()) as { project: ProjectRow };
  return data.project;
}

export async function updateProjectApi(
  accessToken: string,
  id: string,
  payload: UpdateProjectPayload
): Promise<ProjectRow> {
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: authHeaders(accessToken),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to update project.'));
  }
  const data = (await res.json()) as { project: ProjectRow };
  return data.project;
}

export async function duplicateProjectApi(accessToken: string, id: string): Promise<ProjectRow> {
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}/duplicate`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to duplicate project.'));
  }
  const data = (await res.json()) as { project: ProjectRow };
  return data.project;
}

export async function deleteProjectApi(accessToken: string, id: string): Promise<string> {
  const res = await fetch(`/api/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Unable to delete project.'));
  }
  const data = (await res.json()) as { deletedId: string };
  return data.deletedId;
}
