'use client';

import { useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from '@/src/components/ui';
import { useAuth } from '@/src/components/auth/auth-provider';
import { getSupabaseBrowserClient } from '@/src/lib/supabase';
import {
  extractFieldErrors,
  formatAuthError,
  profileUpdateSchema,
} from '@/src/lib/validations/auth';

export interface DashboardProfilePanelProps {
  mode: 'live' | 'preview';
}

export function DashboardProfilePanel({ mode }: DashboardProfilePanelProps) {
  const { user, refreshUser } = useAuth();
  const isPreview = mode === 'preview';

  const currentName =
    typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : isPreview
        ? 'Studio Preview'
        : '';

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

    if (isPreview) {
      setSaveMessage('Preview updated locally. Connect Supabase keys to save to your account.');
      return;
    }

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

  return (
    <div className="max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle>Profile settings</CardTitle>
          <CardDescription>
            Manage how your name appears across Blocksy projects and exports.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} noValidate className="space-y-4">
            <Input
              label="Email address"
              value={isPreview ? 'preview@local.invalid' : user?.email ?? ''}
              disabled
            />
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
            {isPreview ? (
              <Alert variant="warning" title="Local preview mode">
                Changes stay in this browser tab until Supabase environment keys are configured.
              </Alert>
            ) : null}
            {saveError ? <Alert variant="danger" title={saveError} /> : null}
            {saveMessage ? <Alert variant="success" title={saveMessage} /> : null}
            <Button type="submit" variant="primary" isLoading={saving} loadingLabel="Saving…">
              <Save className="h-4 w-4" aria-hidden="true" />
              Save profile
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
