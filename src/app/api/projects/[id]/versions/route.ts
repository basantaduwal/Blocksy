import { NextResponse } from 'next/server';
import { authenticateSupabaseRequest } from '@/src/lib/supabase/auth-request';
import { formatSupabaseDbError } from '@/src/lib/supabase/errors';
import { projectIdSchema } from '@/src/lib/validations/project';
import { websiteSchema } from '@/src/lib/validations/website';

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
    const dbErr = versionsError ?? generationsError;
    console.error('[api/projects/[id]/versions GET]', dbErr?.code, dbErr?.message);
    return NextResponse.json(
      { error: formatSupabaseDbError(dbErr, 'Unable to load project versions right now.') },
      { status: 500 }
    );
  }

  return NextResponse.json({
    project,
    versions: versions ?? [],
    generations: generations ?? [],
  });
}

export async function POST(request: Request, context: RouteContext) {
  const auth = await authenticateSupabaseRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!projectIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const candidate =
    typeof rawBody === 'object' && rawBody !== null && 'schema' in rawBody
      ? (rawBody as { schema: unknown }).schema
      : null;

  const parsed = websiteSchema.safeParse(candidate);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue && issue.path.length > 0 ? issue.path.join('.') : 'schema';
    return NextResponse.json(
      { error: `${path}: ${issue?.message ?? 'Invalid website schema.'}` },
      { status: 400 }
    );
  }

  // Enforce unique section IDs before saving.
  const seenIds = new Set<string>();
  for (const section of parsed.data.sections) {
    if (seenIds.has(section.id)) {
      return NextResponse.json(
        { error: `Duplicate section id "${section.id}". Each section must have a unique id.` },
        { status: 400 }
      );
    }
    seenIds.add(section.id);
  }

  const { data: project, error: projectError } = await auth.supabase
    .from('projects')
    .select('id, user_id')
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .single();

  if (projectError || !project) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }

  const { data: latestVersions } = await auth.supabase
    .from('website_versions')
    .select('version_number')
    .eq('project_id', project.id)
    .order('version_number', { ascending: false })
    .limit(1);

  const nextVersionNumber = (latestVersions?.[0]?.version_number ?? 0) + 1;

  const { data: versionRow, error: insertError } = await auth.supabase
    .from('website_versions')
    .insert({
      project_id: project.id,
      version_number: nextVersionNumber,
      website_schema: parsed.data,
    })
    .select('id, project_id, version_number, website_schema, created_at')
    .single();

  if (insertError || !versionRow) {
    if (insertError) {
      console.error('[api/projects/[id]/versions POST]', insertError.code, insertError.message);
    }
    return NextResponse.json(
      { error: formatSupabaseDbError(insertError, 'Unable to save website version right now.') },
      { status: 500 }
    );
  }

  await auth.supabase
    .from('projects')
    .update({ current_version_id: versionRow.id })
    .eq('id', project.id)
    .eq('user_id', auth.user.id);

  return NextResponse.json({ version: versionRow }, { status: 201 });
}
