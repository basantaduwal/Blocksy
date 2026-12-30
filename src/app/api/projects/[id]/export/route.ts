import { NextResponse } from 'next/server';
import { buildWebsiteZipBuffer } from '@/src/lib/export/zip-builder';
import { authenticateSupabaseRequest } from '@/src/lib/supabase/auth-request';
import { formatSupabaseDbError } from '@/src/lib/supabase/errors';
import { projectIdSchema } from '@/src/lib/validations/project';
import { websiteSchema } from '@/src/lib/validations/website';

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * Exports the project's website as a downloadable standalone React + Vite + Tailwind v4 ZIP.
 * Accepts an optional `{ schema }` JSON body (to export current in-editor edits), or falls
 * back to the project's latest saved immutable version.
 */
export async function POST(request: Request, context: RouteContext) {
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
    .select('id, user_id, current_version_id')
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (projectError) {
    console.error('[api/projects/[id]/export project lookup]', projectError.code, projectError.message);
    return NextResponse.json(
      { error: formatSupabaseDbError(projectError, 'Unable to verify project ownership.') },
      { status: 500 }
    );
  }
  if (!project) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }

  let candidate: unknown = null;
  const contentLength = request.headers.get('content-length');
  if (contentLength !== '0') {
    const rawText = await request.text();
    if (rawText.trim()) {
      try {
        const body = JSON.parse(rawText) as { schema?: unknown };
        candidate = body && typeof body === 'object' ? body.schema : null;
      } catch {
        return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
      }
    }
  }

  if (!candidate) {
    const query = auth.supabase
      .from('website_versions')
      .select('website_schema')
      .eq('project_id', project.id);

    const { data: versionRow, error: versionError } = project.current_version_id
      ? await query.eq('id', project.current_version_id).maybeSingle()
      : await query.order('version_number', { ascending: false }).limit(1).maybeSingle();

    if (versionError) {
      console.error('[api/projects/[id]/export version lookup]', versionError.code, versionError.message);
      return NextResponse.json(
        { error: formatSupabaseDbError(versionError, 'Unable to load website schema for export.') },
        { status: 500 }
      );
    }

    if (!versionRow) {
      return NextResponse.json(
        { error: 'This project has no saved website yet. Generate or save a version first.' },
        { status: 404 }
      );
    }
    candidate = versionRow.website_schema;
  }

  const parsed = websiteSchema.safeParse(candidate);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue && issue.path.length > 0 ? issue.path.join('.') : 'schema';
    return NextResponse.json(
      { error: `${path}: ${issue?.message ?? 'Fix invalid website fields before exporting.'}` },
      { status: 400 }
    );
  }

  try {
    const { buffer, filename } = await buildWebsiteZipBuffer(parsed.data);
    const body = Buffer.from(buffer);

    return new NextResponse(body, {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': String(body.byteLength),
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.error('[api/projects/[id]/export zip]', err);
    return NextResponse.json(
      { error: 'Unable to package ZIP archive right now.' },
      { status: 500 }
    );
  }
}
