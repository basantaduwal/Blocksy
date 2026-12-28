import { NextResponse } from 'next/server';
import { authenticateSupabaseRequest } from '@/src/lib/supabase/auth-request';
import { formatSupabaseDbError } from '@/src/lib/supabase/errors';
import { createProjectSchema } from '@/src/lib/validations/project';

export async function GET(request: Request) {
  const auth = await authenticateSupabaseRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { data, error } = await auth.supabase
    .from('projects')
    .select('id, user_id, name, description, status, thumbnail_url, current_version_id, created_at, updated_at')
    .eq('user_id', auth.user.id)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('[api/projects GET]', error.code, error.message);
    return NextResponse.json(
      { error: formatSupabaseDbError(error, 'Unable to load projects right now.') },
      { status: 500 }
    );
  }

  return NextResponse.json({ projects: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await authenticateSupabaseRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const parsed = createProjectSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid project details.' },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from('projects')
    .insert({
      user_id: auth.user.id,
      name: parsed.data.name,
      description: parsed.data.description || null,
      status: parsed.data.status,
      thumbnail_url: parsed.data.thumbnailUrl || null,
    })
    .select('id, user_id, name, description, status, thumbnail_url, current_version_id, created_at, updated_at')
    .single();

  if (error || !data) {
    if (error) {
      console.error('[api/projects POST]', error.code, error.message);
    }
    return NextResponse.json(
      { error: formatSupabaseDbError(error, 'Unable to create project right now.') },
      { status: 500 }
    );
  }

  return NextResponse.json({ project: data }, { status: 201 });
}
