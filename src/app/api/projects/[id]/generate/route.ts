import { NextResponse } from 'next/server';
import { getGeminiProvider } from '@/src/lib/ai/providers';
import { GeminiGenerationError } from '@/src/lib/ai/providers/gemini';
import { authenticateSupabaseRequest } from '@/src/lib/supabase/auth-request';
import { formatSupabaseDbError } from '@/src/lib/supabase/errors';
import { generateWebsiteRequestSchema } from '@/src/lib/validations/generation';
import { projectIdSchema } from '@/src/lib/validations/project';

// Allow ample execution window for structured Gemini website generation.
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

  const parsed = generateWebsiteRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid generation prompt.' },
      { status: 400 }
    );
  }

  // Confirm caller owns the project (RLS also enforces this).
  const { data: project, error: projectError } = await auth.supabase
    .from('projects')
    .select('id, user_id, name, current_version_id')
    .eq('id', id)
    .eq('user_id', auth.user.id)
    .single();

  if (projectError || !project) {
    return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
  }

  // Record a pending generation audit row before calling Gemini.
  const { data: generationRow, error: generationInsertError } = await auth.supabase
    .from('generations')
    .insert({
      project_id: project.id,
      user_id: auth.user.id,
      prompt: parsed.data.prompt,
      response: null,
      status: 'pending',
      error_message: null,
    })
    .select('id, project_id, user_id, prompt, response, status, error_message, created_at')
    .single();

  if (generationInsertError || !generationRow) {
    if (generationInsertError) {
      console.error('[api/projects/[id]/generate insert]', generationInsertError.code, generationInsertError.message);
    }
    return NextResponse.json(
      {
        error: formatSupabaseDbError(
          generationInsertError,
          'Unable to start generation record. Ensure database migrations have been applied.'
        ),
      },
      { status: 500 }
    );
  }

  try {
    const provider = getGeminiProvider();
    const result = await provider.generateWebsite({
      prompt: parsed.data.prompt,
      preferredStyle: parsed.data.preferredStyle,
    });

    // Determine next immutable version number for this project.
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
      await auth.supabase
        .from('generations')
        .update({
          status: 'failed',
          error_message: 'Generated website could not be saved as a project version.',
        })
        .eq('id', generationRow.id);

      return NextResponse.json(
        { error: 'Website generated, but saving the version failed.' },
        { status: 500 }
      );
    }

    // Update project pointer and mark generation succeeded.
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
        : 'Unable to generate website right now. Please try again.';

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
