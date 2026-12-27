import { NextResponse } from 'next/server';
import { authenticateSupabaseRequest } from '@/src/lib/supabase/auth-request';
import { buildDuplicateProjectName } from '@/src/lib/utils/projects';
import { projectIdSchema } from '@/src/lib/validations/project';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  const auth = await authenticateSupabaseRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;
  const parsedId = projectIdSchema.safeParse(id);
  if (!parsedId.success) {
    return NextResponse.json({ error: 'Invalid project identifier.' }, { status: 400 });
  }

  const { data: source, error: lookupError } = await auth.supabase
    .from('projects')
    .select('id, name, description, thumbnail_url')
    .eq('id', parsedId.data)
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (lookupError) {
    return NextResponse.json({ error: 'Unable to duplicate project right now.' }, { status: 500 });
  }
  if (!source) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }

  const { data: created, error: insertError } = await auth.supabase
    .from('projects')
    .insert({
      user_id: auth.user.id,
      name: buildDuplicateProjectName(source.name),
      description: source.description,
      status: 'draft',
      thumbnail_url: source.thumbnail_url,
    })
    .select('id, user_id, name, description, status, thumbnail_url, current_version_id, created_at, updated_at')
    .single();

  if (insertError || !created) {
    return NextResponse.json({ error: 'Unable to duplicate project right now.' }, { status: 500 });
  }

  return NextResponse.json({ project: created }, { status: 201 });
}
