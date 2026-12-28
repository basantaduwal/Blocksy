import { NextResponse } from 'next/server';
import { authenticateSupabaseRequest } from '@/src/lib/supabase/auth-request';
import { formatSupabaseDbError } from '@/src/lib/supabase/errors';
import { projectIdSchema, updateProjectSchema } from '@/src/lib/validations/project';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  const auth = await authenticateSupabaseRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;
  const parsedId = projectIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: 'Invalid project identifier.' }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from('projects')
    .select('id, user_id, name, description, status, thumbnail_url, current_version_id, created_at, updated_at')
    .eq('id', parsedId.data)
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (error) {
    console.error('[api/projects/[id] GET]', error.code, error.message);
    return NextResponse.json(
      { error: formatSupabaseDbError(error, 'Unable to load project right now.') },
      { status: 500 }
    );
  }
  if (!data) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }

  return NextResponse.json({ project: data });
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await authenticateSupabaseRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;
  const parsedId = projectIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: 'Invalid project identifier.' }, { status: 400 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const parsed = updateProjectSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid project update.' },
      { status: 400 }
    );
  }

  const updates: {
    name?: string;
    description?: string | null;
    status?: 'draft' | 'published' | 'archived';
    thumbnail_url?: string | null;
  } = {};

  if (parsed.data.name !== undefined) updates.name = parsed.data.name;
  if (parsed.data.description !== undefined) updates.description = parsed.data.description || null;
  if (parsed.data.status !== undefined) updates.status = parsed.data.status;
  if (parsed.data.thumbnailUrl !== undefined) updates.thumbnail_url = parsed.data.thumbnailUrl || null;

  const { data, error } = await auth.supabase
    .from('projects')
    .update(updates)
    .eq('id', parsedId.data)
    .eq('user_id', auth.user.id)
    .select('id, user_id, name, description, status, thumbnail_url, current_version_id, created_at, updated_at')
    .maybeSingle();

  if (error) {
    console.error('[api/projects/[id] PATCH]', error.code, error.message);
    return NextResponse.json(
      { error: formatSupabaseDbError(error, 'Unable to update project right now.') },
      { status: 500 }
    );
  }
  if (!data) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }

  return NextResponse.json({ project: data });
}

export async function DELETE(request: Request, context: RouteContext) {
  const auth = await authenticateSupabaseRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;
  const parsedId = projectIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: 'Invalid project identifier.' }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from('projects')
    .delete()
    .eq('id', parsedId.data)
    .eq('user_id', auth.user.id)
    .select('id')
    .maybeSingle();

  if (error) {
    console.error('[api/projects/[id] DELETE]', error.code, error.message);
    return NextResponse.json(
      { error: formatSupabaseDbError(error, 'Unable to delete project right now.') },
      { status: 500 }
    );
  }
  if (!data) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }

  return NextResponse.json({ deletedId: data.id });
}
