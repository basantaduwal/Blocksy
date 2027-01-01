'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Alert, Button } from '@/src/components/ui';
import { AuthShell } from '@/src/components/auth/auth-shell';
import { PasswordInput } from '@/src/components/auth/password-input';
import { useAuth } from '@/src/components/auth/auth-provider';
import { getSupabaseBrowserClient } from '@/src/lib/supabase';
import {
  extractFieldErrors,
  formatAuthError,
  resetPasswordSchema,
} from '@/src/lib/validations/auth';

export default function ResetPasswordPage() {
  const { isConfigured } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [updated, setUpdated] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const parsed = resetPasswordSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setFieldErrors(extractFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setFormError(
        'Updating passwords requires Supabase keys (NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY).'
      );
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    setSubmitting(false);

    if (error) {
      setFormError(formatAuthError(error.message));
      return;
    }

    setUpdated(true);
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password to secure your Blocksy account."
      footer={
        <Link href="/login" className="font-bold text-bs-ink underline underline-offset-4">
          Return to log in
        </Link>
      }
    >
      {!isConfigured ? (
        <div className="mb-5">
          <Alert variant="warning" title="Supabase not connected yet">
            Password updates activate once your Supabase environment keys are configured.
          </Alert>
        </div>
      ) : null}

      {updated ? (
        <div className="space-y-4">
          <Alert variant="success" title="Password updated">
            Your password has been changed. You can now continue to your dashboard.
          </Alert>
          <Link href="/dashboard" className="block">
            <Button variant="primary" size="lg" className="w-full">
              Open dashboard
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <PasswordInput
            label="New password"
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
            }}
            helperText="Use at least 8 characters with a letter and a number."
            error={fieldErrors.password}
            required
          />

          <PasswordInput
            label="Confirm new password"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              if (fieldErrors.confirmPassword)
                setFieldErrors((p) => ({ ...p, confirmPassword: '' }));
            }}
            error={fieldErrors.confirmPassword}
            required
          />

          {formError ? <Alert variant="danger" title={formError} /> : null}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            isLoading={submitting}
            loadingLabel="Updating password…"
          >
            Update password
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
