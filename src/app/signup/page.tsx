'use client';

import { Suspense, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Alert, Button, Input } from '@/src/components/ui';
import { AuthShell } from '@/src/components/auth/auth-shell';
import { PasswordInput } from '@/src/components/auth/password-input';
import { useAuth } from '@/src/components/auth/auth-provider';
import { getSupabaseBrowserClient } from '@/src/lib/supabase';
import { extractFieldErrors, formatAuthError, signupSchema } from '@/src/lib/validations/auth';

function SignupFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isConfigured } = useAuth();
  const pendingPrompt = searchParams.get('prompt') ?? '';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const parsed = signupSchema.safeParse({ fullName, email, password, confirmPassword });
    if (!parsed.success) {
      setFieldErrors(extractFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setFormError(
        'Account creation requires Supabase keys (NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY).'
      );
      return;
    }

    setSubmitting(true);
    const redirectTo =
      typeof window !== 'undefined'
        ? `${window.location.origin}/dashboard${pendingPrompt ? `?prompt=${encodeURIComponent(pendingPrompt)}` : ''}`
        : undefined;

    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { full_name: parsed.data.fullName },
        emailRedirectTo: redirectTo,
      },
    });
    setSubmitting(false);

    if (error) {
      setFormError(formatAuthError(error.message));
      return;
    }

    if (data.session) {
      const target = pendingPrompt
        ? `/dashboard?prompt=${encodeURIComponent(pendingPrompt)}`
        : '/dashboard';
      router.replace(target);
      return;
    }

    setConfirmationSent(true);
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start turning plain-language ideas into live websites with Blocksy."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-sf-ink underline underline-offset-4">
            Log in
          </Link>
        </>
      }
    >
      {pendingPrompt ? (
        <div className="mb-5">
          <Alert variant="info" title="Saved prompt ready">
            <p className="mt-1 line-clamp-2 text-xs">{pendingPrompt}</p>
          </Alert>
        </div>
      ) : null}

      {!isConfigured ? (
        <div className="mb-5">
          <Alert variant="warning" title="Supabase not connected yet">
            Form validation works now; registration activates once your Supabase environment keys
            are configured.
          </Alert>
        </div>
      ) : null}

      {confirmationSent ? (
        <Alert variant="success" title="Check your email">
          We sent a confirmation link to verify your address. Open it to finish setting up your
          Blocksy workspace.
        </Alert>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="Full name"
            autoComplete="name"
            placeholder="Alex Rivera"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: '' }));
            }}
            error={fieldErrors.fullName}
            required
          />

          <Input
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="you@studio.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
            }}
            error={fieldErrors.email}
            required
          />

          <PasswordInput
            label="Password"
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
            label="Confirm password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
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
            loadingLabel="Creating account…"
          >
            Create account
          </Button>
        </form>
      )}
    </AuthShell>
  );
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupFormContent />
    </Suspense>
  );
}
