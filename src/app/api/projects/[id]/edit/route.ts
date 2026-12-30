import { NextResponse } from 'next/server';
import { getGeminiProvider } from '@/src/lib/ai/providers';
import { GeminiGenerationError } from '@/src/lib/ai/providers/gemini';
import { authenticateSupabaseRequest } from '@/src/lib/supabase/auth-request';
import { formatSupabaseDbError } from '@/src/lib/supabase/errors';
import { editWebsiteRequestSchema } from '@/src/lib/validations/generation';
import { projectIdSchema } from '@/src/lib/validations/project';

// Allow ample execution window for structured Gemini editing calls.
export const maxDuration = 300;

interface RouteContext {
  params: Promise<{ id: string }>;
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

  const parsed = editWebsiteRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message ?? 'Invalid edit request.' },
      { status: 400 }
    );
  }

  const { instruction, currentSchema, targetSectionId } = parsed.data;

  // Enforce unique section IDs before sending to Gemini.
  const seenIds = new Set<string>();
  for (const section of currentSchema.sections) {
    if (seenIds.has(section.id)) {
      return NextResponse.json(
        { error: `Duplicate section id "${section.id}". Each section must have a unique id.` },
        { status: 400 }
      );
    }
    seenIds.add(section.id);
  }

  if (targetSectionId && !seenIds.has(targetSectionId)) {
    return NextResponse.json(
      { error: 'The selected target section no longer exists in this website.' },
      { status: 400 }
    );
  }

  // Confirm caller owns the project (RLS also enforces this).
  const { data: project, error: projectError } = await auth.supabase
    .from('projects')
    .select('id, user_id, name, current_version_id')
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .maybeSingle();

  if (projectError) {
    console.error('[api/projects/[id]/edit project lookup]', projectError.code, projectError.message);
    return NextResponse.json(
      { error: formatSupabaseDbError(projectError, 'Unable to verify project ownership.') },
      { status: 500 }
    );
  }
  if (!project) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }

  const auditPrompt = targetSectionId
    ? `[Edit: #${targetSectionId}] ${instruction}`
    : `[Edit: site] ${instruction}`;

  const { data: generationRow, error: generationInsertError } = await auth.supabase
    .from('generations')
    .insert({
      project_id: project.id,
      user_id: auth.user.id,
      prompt: auditPrompt,
      response: null,
      status: 'pending',
      error_message: null,
    })
    .select('id, project_id, user_id, prompt, response, status, error_message, created_at')
    .single();

  if (generationInsertError || !generationRow) {
    if (generationInsertError) {
      console.error('[api/projects/[id]/edit generation insert]', generationInsertError.code, generationInsertError.message);
    }
    return NextResponse.json(
      {
        error: formatSupabaseDbError(
          generationInsertError,
          'Unable to start edit record. Ensure database migrations have been applied.'
        ),
      },
      { status: 500 }
    );
  }

  try {
    const provider = getGeminiProvider();
    const result = await provider.editWebsite({
      currentSchema,
      instruction,
      targetSectionId,
    });

    // Guarantee unique section IDs in the returned schema before saving.
    const outIds = new Set<string>();
    for (const section of result.schema.sections) {
      if (outIds.has(section.id)) {
        throw new GeminiGenerationError(
          `AI returned duplicate section id "${section.id}". Please try again.`,
          502
        );
      }
      outIds.add(section.id);
    }

    const { data: latestVersions } = await auth.supabase
      .from('website_versions')
      .select('version_number')
      .eq('project_id', project.id)
      .order('version_number', { ascending: false })
      .limit(1);

    const nextVersionNumber = (latestVersions?.[0]?.version_number ?? 0) + 1;

    const { data: versionRow, error: versionInsertError } = await auth.supabase
      .from('website_versions')
      .insert({
        project_id: project.id,
        version_number: nextVersionNumber,
        website_schema: result.schema,
      })
      .select('id, project_id, version_number, website_schema, created_at')
      .single();

    if (versionInsertError || !versionRow) {
      if (versionInsertError) {
        console.error('[api/projects/[id]/edit version insert]', versionInsertError.code, versionInsertError.message);
      }
      await auth.supabase
        .from('generations')
        .update({
          status: 'failed',
          error_message: 'Edited website could not be saved as a new version.',
        })
        .eq('id', generationRow.id);

      return NextResponse.json(
        { error: formatSupabaseDbError(versionInsertError, 'Edit applied, but saving the new version failed.') },
        { status: 500 }
      );
    }

    const [{ data: updatedGeneration }] = await Promise.all([
      auth.supabase
        .from('generations')
        .update({
          status: 'succeeded',
          response: result.schema,
          error_message: null,
        })
        .eq('id', generationRow.id)
        .select('id, project_id, user_id, prompt, response, status, error_message, created_at')
        .single(),
      auth.supabase
        .from('projects')
        .update({ current_version_id: versionRow.id })
        .eq('id', project.id)
        .eq('user_id', auth.user.id),
    ]);

    return NextResponse.json(
      {
        version: versionRow,
        generation: updatedGeneration ?? {
          ...generationRow,
          status: 'succeeded',
          response: result.schema,
        },
        schema: result.schema,
        summary: result.summary,
        provider: result.provider,
      },
      { status: 201 }
    );
  } catch (error) {
    const status = error instanceof GeminiGenerationError ? error.status : 502;
    const message =
      error instanceof Error && error.message.trim()
        ? error.message
        : 'Unable to apply AI edit right now. Please try again.';

    await auth.supabase
      .from('generations')
      .update({
        status: 'failed',
        error_message: message.slice(0, 500),
      })
      .eq('id', generationRow.id);

    return NextResponse.json({ error: message }, { status });
  }
}
