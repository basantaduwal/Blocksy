'use client';

import { Suspense, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Alert, Button, Input } from '@/src/components/ui';
import { AuthShell } from '@/src/components/auth/auth-shell';
import { PasswordInput } from '@/src/components/auth/password-input';
import { useAuth } from '@/src/components/auth/auth-provider';
import { getSupabaseBrowserClient } from '@/src/lib/supabase';
import {
  extractFieldErrors,
  formatAuthError,
  loginSchema,
  sanitizeRedirectPath,
} from '@/src/lib/validations/auth';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isConfigured } = useAuth();
  const nextPath = sanitizeRedirectPath(searchParams.get('next'), '/dashboard');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(extractFieldErrors(parsed.error));
      return;
    }

    setFieldErrors({});
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setFormError(
        'Live sign-in requires Supabase keys (NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY).'
      );
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    setSubmitting(false);

    if (error) {
      setFormError(formatAuthError(error.message));
      return;
    }

    router.replace(nextPath);
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to open your Blocksy workspace and saved websites."
      footer={
        <>
          New to Blocksy?{' '}
          <Link href="/signup" className="font-bold text-sf-ink underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      {!isConfigured ? (
        <div className="mb-5">
          <Alert variant="warning" title="Supabase not connected yet">
            Form validation works now; live sign-in activates once your Supabase environment keys
            are configured.
          </Alert>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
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

        <div className="space-y-1.5">
          <PasswordInput
            label="Password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
            }}
            error={fieldErrors.password}
            required
          />
          <div className="text-right">
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-sf-ink-muted underline underline-offset-4 hover:text-sf-ink"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        {formError ? <Alert variant="danger" title={formError} /> : null}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          isLoading={submitting}
          loadingLabel="Signing in…"
        >
          Log in
        </Button>
      </form>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginFormContent />
    </Suspense>
  );
}
