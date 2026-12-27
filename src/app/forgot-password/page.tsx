'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Alert, Button, Input } from '@/src/components/ui';
import { AuthShell } from '@/src/components/auth/auth-shell';
import { useAuth } from '@/src/components/auth/auth-provider';
import { getSupabaseBrowserClient } from '@/src/lib/supabase';
import {
  extractFieldErrors,
  forgotPasswordSchema,
  formatAuthError,
} from '@/src/lib/validations/auth';

export default function ForgotPasswordPage() {
  const { isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setFieldError(extractFieldErrors(parsed.error).email);
      return;
    }

    setFieldError(undefined);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setFormError(
        'Password reset emails require Supabase keys (NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY).'
      );
      return;
    }

    setSubmitting(true);
    const redirectTo =
      typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined;
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo,
    });
    setSubmitting(false);

    if (error) {
      setFormError(formatAuthError(error.message));
      return;
    }

    setSubmitted(true);
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your account email and we will send a recovery link."
      footer={
        <>
          Remembered your password?{' '}
          <Link href="/login" className="font-bold text-sf-ink underline underline-offset-4">
            Back to log in
          </Link>
        </>
      }
    >
      {!isConfigured ? (
        <div className="mb-5">
          <Alert variant="warning" title="Supabase not connected yet">
            Email recovery activates once your Supabase environment keys are configured.
          </Alert>
        </div>
      ) : null}

      {submitted ? (
        <Alert variant="success" title="Reset link requested">
          If an account exists for that email address, you will receive a password reset link
          shortly.
        </Alert>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@studio.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldError) setFieldError(undefined);
            }}
            error={fieldError}
            required
          />
          {formError ? <Alert variant="danger" title={formError} /> : null}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            isLoading={submitting}
            loadingLabel="Sending link…"
          >
            Send reset link
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
