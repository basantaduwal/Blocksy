import { NextResponse } from 'next/server';
import { authenticateSupabaseRequest } from '@/src/lib/supabase/auth-request';
import { formatSupabaseDbError } from '@/src/lib/supabase/errors';
import { projectIdSchema } from '@/src/lib/validations/project';
import { websiteSchema } from '@/src/lib/validations/website';

interface RouteContext {
  params: Promise<{ id: string; versionId: string }>;
}

/**
 * Restores an earlier immutable website_versions snapshot by creating a NEW version
 * with the copied schema so history is never overwritten or lost.
 */
export async function POST(request: Request, context: RouteContext) {
  const auth = await authenticateSupabaseRequest(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const { id, versionId } = await context.params;
  if (!projectIdSchema.safeParse(id).success || !projectIdSchema.safeParse(versionId).success) {
    return NextResponse.json({ error: 'Invalid project or version identifier.' }, { status: 400 });
  }

  const { data: project, error: projectError } = await auth.supabase
    .from('projects')
    .select('id, user_id')
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (projectError) {
    console.error('[api/versions/restore project lookup]', projectError.code, projectError.message);
    return NextResponse.json(
      { error: formatSupabaseDbError(projectError, 'Unable to verify project ownership.') },
      { status: 500 }
    );
  }
  if (!project) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }

  const { data: targetVersion, error: targetError } = await auth.supabase
    .from('website_versions')
    .select('id, project_id, version_number, website_schema')
    .eq('id', versionId)
    .eq('project_id', project.id)
    .maybeSingle();

  if (targetError) {
    console.error('[api/versions/restore target lookup]', targetError.code, targetError.message);
    return NextResponse.json(
      { error: formatSupabaseDbError(targetError, 'Unable to load the version to restore.') },
      { status: 500 }
    );
  }
  if (!targetVersion) {
    return NextResponse.json({ error: 'Version not found.' }, { status: 404 });
  }

  const parsed = websiteSchema.safeParse(targetVersion.website_schema);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'This historical snapshot does not match the current website schema.' },
      { status: 422 }
    );
  }

  const { data: latestVersions } = await auth.supabase
    .from('website_versions')
    .select('version_number')
    .eq('project_id', project.id)
    .order('version_number', { ascending: false })
    .limit(1);

  const nextVersionNumber = (latestVersions?.[0]?.version_number ?? 0) + 1;

  const { data: restoredRow, error: insertError } = await auth.supabase
    .from('website_versions')
    .insert({
      project_id: project.id,
      version_number: nextVersionNumber,
      website_schema: parsed.data,
    })
    .select('id, project_id, version_number, website_schema, created_at')
    .single();

  if (insertError || !restoredRow) {
    if (insertError) {
      console.error('[api/versions/restore insert]', insertError.code, insertError.message);
    }
    return NextResponse.json(
      { error: formatSupabaseDbError(insertError, 'Unable to restore version right now.') },
      { status: 500 }
    );
  }

  await auth.supabase
    .from('projects')
    .update({ current_version_id: restoredRow.id })
    .eq('id', project.id)
    .eq('user_id', auth.user.id);

  return NextResponse.json(
    {
      version: restoredRow,
      restoredFromVersionNumber: targetVersion.version_number,
    },
    { status: 201 }
  );
}
