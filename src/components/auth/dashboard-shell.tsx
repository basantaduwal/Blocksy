'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { LogOut, Save } from 'lucide-react';
import { Alert, Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, ThemeToggle } from '@/src/components/ui';
import { getSupabaseBrowserClient } from '@/src/lib/supabase';
import { extractFieldErrors, formatAuthError, profileUpdateSchema } from '@/src/lib/validations/auth';
import { useThemeSync } from '@/src/hooks/use-theme';
import { useAuth } from './auth-provider';

export function DashboardShell() {
  useThemeSync();
  const { user, signOut, refreshUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPrompt = searchParams.get('prompt') ?? '';

  const currentName =
    typeof user?.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '';

  const [fullName, setFullName] = useState(currentName);
  const [nameError, setNameError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setSaveMessage(null);
    setSaveError(null);

    const parsed = profileUpdateSchema.safeParse({ fullName });
    if (!parsed.success) {
      const errs = extractFieldErrors(parsed.error);
      setNameError(errs.fullName);
      return;
    }

    setNameError(undefined);
    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;

    setSaving(true);
    const { error: authErr } = await supabase.auth.updateUser({
      data: { full_name: parsed.data.fullName },
    });

    if (authErr) {
      setSaving(false);
      setSaveError(formatAuthError(authErr.message));
      return;
    }

    await supabase
      .from('profiles')
      .update({ full_name: parsed.data.fullName })
      .eq('id', user.id);

    await refreshUser();
    setSaving(false);
    setSaveMessage('Profile updated.');
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/login');
  };

  return (
    <div className="min-h-screen bg-sf-canvas text-sf-ink">
      <header className="w-full border-b-2 border-sf-border bg-sf-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="font-display text-xl font-extrabold tracking-tight text-sf-ink whitespace-nowrap">
            Blocksy
          </Link>
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline text-sm text-sf-ink-muted truncate max-w-[200px]">
              {user?.email}
            </span>
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Log out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-sf-border pb-6">
          <div>
            <p className="text-sm font-semibold text-sf-ink-muted">Protected workspace</p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-sf-ink">
              Welcome{currentName ? `, ${currentName}` : ''}
            </h1>
          </div>
          <Badge variant="mint">Authenticated</Badge>
        </div>

        {initialPrompt ? (
          <Alert variant="info" title="Your website prompt is ready">
            <p className="mt-1 text-sm">{initialPrompt}</p>
            <p className="mt-2 text-xs opacity-80">
              Full project creation and AI generation connect in Phase 3 &amp; Phase 4.
            </p>
          </Alert>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Profile settings</CardTitle>
              <CardDescription>Manage how your name appears across Blocksy projects.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} noValidate className="space-y-4">
                <Input label="Email address" value={user?.email ?? ''} disabled />
                <Input
                  label="Full name"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (nameError) setNameError(undefined);
                  }}
                  error={nameError}
                  required
                />
                {saveError ? <Alert variant="danger" title={saveError} /> : null}
                {saveMessage ? <Alert variant="success" title={saveMessage} /> : null}
                <Button type="submit" variant="primary" isLoading={saving} loadingLabel="Saving…">
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save profile
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card variant="muted" className="lg:col-span-7 flex flex-col justify-between">
            <CardHeader>
              <CardTitle>Your websites</CardTitle>
              <CardDescription>
                Project dashboard CRUD, search, sorting, and website generation arrive in Phase 3
                and Phase 4.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-sf-ink-muted">
                You have no saved websites yet. Once Phase 3 is approved, your created projects,
                thumbnails, and version history will appear here.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
