import { NextResponse } from 'next/server';
import { authenticateSupabaseRequest } from '@/src/lib/supabase/auth-request';
import { projectIdSchema } from '@/src/lib/validations/project';

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  const auth = await authenticateSupabaseRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!projectIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
  }

  const { data: project, error: projectError } = await auth.supabase
    .from('projects')
    .select('id, user_id, name, description, status, thumbnail_url, current_version_id, created_at, updated_at')
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .single();

  if (projectError || !project) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }

  const [{ data: versions, error: versionsError }, { data: generations, error: generationsError }] =
    await Promise.all([
      auth.supabase
        .from('website_versions')
        .select('id, project_id, version_number, website_schema, created_at')
        .eq('project_id', project.id)
        .order('version_number', { ascending: false }),
      auth.supabase
        .from('generations')
        .select('id, project_id, user_id, prompt, status, error_message, created_at')
        .eq('project_id', project.id)
        .eq('user_id', auth.user.id)
        .order('created_at', { ascending: false })
        .limit(20),
    ]);

  if (versionsError || generationsError) {
    return NextResponse.json(
      { error: 'Unable to load project versions right now.' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    project,
    versions: versions ?? [],
    generations: generations ?? [],
  });
}
