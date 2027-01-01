'use client';

import { useState, type FormEvent } from 'react';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  LayoutGrid,
  List,
  LogOut,
  Mail,
  Monitor,
  Moon,
  RotateCcw,
  Save,
  ShieldCheck,
  Smartphone,
  Sun,
  Tablet,
} from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Tabs,
} from '@/src/components/ui';
import { useAuth } from '@/src/components/auth/auth-provider';
import { WEBSITE_STYLE_PRESETS } from '@/src/lib/ai/schema';
import { getSupabaseBrowserClient } from '@/src/lib/supabase';
import { getProjectCounts, type ProjectSortOption } from '@/src/lib/utils/projects';
import {
  extractFieldErrors,
  formatAuthError,
  profileUpdateSchema,
  resetPasswordSchema,
} from '@/src/lib/validations/auth';
import { useUIStore, type AccentPreset, type DefaultStylePreset } from '@/src/stores/ui-store';
import type { ProjectRow } from '@/src/types/database';

export interface DashboardProfilePanelProps {
  mode: 'live' | 'preview';
  projects: ProjectRow[];
  onSignOut: () => Promise<void>;
}

type SettingsTabId = 'profile' | 'appearance' | 'workspace' | 'security' | 'account';

const ACCENT_OPTIONS: { id: AccentPreset; label: string; swatch: string }[] = [
  { id: 'yellow', label: 'Yellow', swatch: 'bg-[#FFE66D]' },
  { id: 'coral', label: 'Coral', swatch: 'bg-[#FF8A5B]' },
  { id: 'mint', label: 'Mint', swatch: 'bg-[#A8E6CF]' },
  { id: 'lavender', label: 'Lavender', swatch: 'bg-[#B8A1FF]' },
];

const SORT_OPTIONS: { value: ProjectSortOption; label: string }[] = [
  { value: 'updated_desc', label: 'Recently updated' },
  { value: 'created_desc', label: 'Newest created' },
  { value: 'name_asc', label: 'Name (A–Z)' },
];

const STYLE_OPTIONS: { value: DefaultStylePreset; label: string }[] = [
  { value: '', label: 'Auto (match each prompt)' },
  ...WEBSITE_STYLE_PRESETS.map((preset) => ({
    value: preset.id,
    label: `${preset.label} — ${preset.description}`,
  })),
];

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.split('@')[0] || 'B';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatMemberSince(raw: string | undefined): string | null {
  if (!raw) return null;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

export function DashboardProfilePanel({ mode, projects, onSignOut }: DashboardProfilePanelProps) {
  const { user, refreshUser } = useAuth();
  const isPreview = mode === 'preview';

  const theme = useUIStore((s) => s.theme);
  const accent = useUIStore((s) => s.accent);
  const defaultProjectView = useUIStore((s) => s.defaultProjectView);
  const defaultProjectSort = useUIStore((s) => s.defaultProjectSort);
  const defaultPreviewViewport = useUIStore((s) => s.defaultPreviewViewport);
  const defaultPreferredStyle = useUIStore((s) => s.defaultPreferredStyle);
  const studioBrandName = useUIStore((s) => s.studioBrandName);

  const setTheme = useUIStore((s) => s.setTheme);
  const setAccent = useUIStore((s) => s.setAccent);
  const setDefaultProjectView = useUIStore((s) => s.setDefaultProjectView);
  const setDefaultProjectSort = useUIStore((s) => s.setDefaultProjectSort);
  const setDefaultPreviewViewport = useUIStore((s) => s.setDefaultPreviewViewport);
  const setDefaultPreferredStyle = useUIStore((s) => s.setDefaultPreferredStyle);
  const setStudioBrandName = useUIStore((s) => s.setStudioBrandName);
  const resetPreferences = useUIStore((s) => s.resetPreferences);

  const [activeTab, setActiveTab] = useState<SettingsTabId>('profile');

  // Profile state
  const currentName =
    typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : isPreview
        ? 'Studio Preview'
        : '';
  const email = isPreview ? 'preview@local.invalid' : user?.email ?? '';
  const emailConfirmed = isPreview ? true : Boolean(user?.email_confirmed_at);
  const memberSince = formatMemberSince(user?.created_at);

  const [fullName, setFullName] = useState(currentName);
  const [brandInput, setBrandInput] = useState(studioBrandName);
  const [nameError, setNameError] = useState<string | undefined>();
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Workspace preferences feedback
  const [prefsMessage, setPrefsMessage] = useState<string | null>(null);

  // Security / password state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [signingOutOthers, setSigningOutOthers] = useState(false);
  const [securityMessage, setSecurityMessage] = useState<string | null>(null);
  const [securityError, setSecurityError] = useState<string | null>(null);

  // Account / data feedback
  const [accountMessage, setAccountMessage] = useState<string | null>(null);

  const counts = getProjectCounts(projects);

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setProfileMessage(null);
    setProfileError(null);

    const parsed = profileUpdateSchema.safeParse({ fullName });
    if (!parsed.success) {
      const errs = extractFieldErrors(parsed.error);
      setNameError(errs.fullName);
      return;
    }

    setNameError(undefined);
    setStudioBrandName(brandInput.trim());

    if (isPreview) {
      setProfileMessage('Preview updated locally. Connect Supabase keys to save to your account.');
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;

    setSavingProfile(true);
    const { error: authErr } = await supabase.auth.updateUser({
      data: { full_name: parsed.data.fullName },
    });

    if (authErr) {
      setSavingProfile(false);
      setProfileError(formatAuthError(authErr.message));
      return;
    }

    await supabase
      .from('profiles')
      .update({ full_name: parsed.data.fullName })
      .eq('id', user.id);

    await refreshUser();
    setSavingProfile(false);
    setProfileMessage('Profile saved.');
  };

  const handleUpdatePassword = async (event: FormEvent) => {
    event.preventDefault();
    setSecurityMessage(null);
    setSecurityError(null);

    const parsed = resetPasswordSchema.safeParse({
      password: newPassword,
      confirmPassword,
    });
    if (!parsed.success) {
      setPasswordErrors(extractFieldErrors(parsed.error));
      return;
    }
    setPasswordErrors({});

    if (isPreview) {
      setSecurityMessage('Password changes require a signed-in account.');
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;

    setUpdatingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
    setUpdatingPassword(false);

    if (error) {
      setSecurityError(formatAuthError(error.message));
      return;
    }

    setNewPassword('');
    setConfirmPassword('');
    setSecurityMessage('Password updated successfully.');
  };

  const handleSendResetEmail = async () => {
    setSecurityMessage(null);
    setSecurityError(null);

    if (isPreview || !email) {
      setSecurityMessage('Password reset emails require a signed-in account.');
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setSendingReset(true);
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    setSendingReset(false);

    if (error) {
      setSecurityError(formatAuthError(error.message));
      return;
    }
    setSecurityMessage(`Password reset link sent to ${email}.`);
  };

  const handleSignOutOtherDevices = async () => {
    setSecurityMessage(null);
    setSecurityError(null);

    if (isPreview) {
      setSecurityMessage('Session management requires a signed-in account.');
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    setSigningOutOthers(true);
    const { error } = await supabase.auth.signOut({ scope: 'others' });
    setSigningOutOthers(false);

    if (error) {
      setSecurityError(formatAuthError(error.message));
      return;
    }
    setSecurityMessage('Signed out of all other sessions.');
  };

  const handleResetPreferences = () => {
    resetPreferences();
    setBrandInput('');
    setPrefsMessage('Workspace and appearance preferences reset to defaults.');
    setAccountMessage('Local browser preferences cleared.');
  };

  const handleDownloadProjectsSummary = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      accountEmail: email,
      studioBrandName: studioBrandName || null,
      counts,
      projects: projects.map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        status: item.status,
        hasSavedVersion: Boolean(item.current_version_id),
        createdAt: item.created_at,
        updatedAt: item.updated_at,
      })),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `blocksy-projects-summary-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setAccountMessage('Projects summary downloaded.');
  };

  const profileContent = (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      <Card className="lg:col-span-8">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            Update how your name appears across your workspace and exports.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveProfile} noValidate className="space-y-4">
            <Input
              label="Email address"
              value={email}
              disabled
              helperText={
                emailConfirmed
                  ? 'Your email address is verified.'
                  : 'Check your inbox to verify your email address.'
              }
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
            <Input
              label="Default studio or brand name (optional)"
              placeholder="e.g., Northwind Studio"
              value={brandInput}
              maxLength={80}
              onChange={(e) => setBrandInput(e.target.value)}
              helperText="Saved locally in this browser and included in project summary exports."
            />
            {isPreview ? (
              <Alert variant="warning" title="Local preview mode">
                Changes stay in this browser tab until Supabase environment keys are configured.
              </Alert>
            ) : null}
            {profileError ? <Alert variant="danger" title={profileError} /> : null}
            {profileMessage ? <Alert variant="success" title={profileMessage} /> : null}
            <Button type="submit" variant="primary" isLoading={savingProfile} loadingLabel="Saving…">
              <Save className="h-4 w-4" aria-hidden="true" />
              Save profile
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card variant="muted" className="lg:col-span-4">
        <CardContent className="mt-0 flex flex-col items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-[4px] sf-border bg-sf-accent font-display text-xl font-extrabold text-sf-accent-ink">
            {getInitials(fullName, email)}
          </div>
          <div className="min-w-0 w-full">
            <p className="font-display text-lg font-bold text-sf-ink truncate">
              {fullName.trim() || 'Blocksy User'}
            </p>
            <p className="text-xs text-sf-ink-muted truncate">{email}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant={emailConfirmed ? 'mint' : 'warning'}>
              {emailConfirmed ? 'Verified' : 'Unverified'}
            </Badge>
            {memberSince ? <Badge variant="neutral">Since {memberSince}</Badge> : null}
          </div>
          {studioBrandName ? (
            <div className="w-full border-t-2 border-sf-border pt-3 text-xs">
              <p className="text-sf-ink-muted">Studio name</p>
              <p className="mt-0.5 font-semibold text-sf-ink truncate">{studioBrandName}</p>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );

  const appearanceContent = (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>
          Customize the Blocksy editor theme. Websites you generate keep their own independent styling.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <p className="mb-2.5 text-sm font-bold text-sf-ink">Theme mode</p>
          <div className="grid grid-cols-2 gap-3 max-w-sm">
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[4px] sf-border px-4 py-2 text-sm font-bold transition-colors ${
                theme === 'light'
                  ? 'bg-sf-accent text-sf-accent-ink sf-shadow-sm'
                  : 'bg-sf-surface text-sf-ink hover:bg-sf-surface-muted'
              }`}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              Light
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[4px] sf-border px-4 py-2 text-sm font-bold transition-colors ${
                theme === 'dark'
                  ? 'bg-sf-accent text-sf-accent-ink sf-shadow-sm'
                  : 'bg-sf-surface text-sf-ink hover:bg-sf-surface-muted'
              }`}
            >
              <Moon className="h-4 w-4" aria-hidden="true" />
              Dark
            </button>
          </div>
        </div>

        <div className="border-t-2 border-sf-border pt-5">
          <p className="mb-2.5 text-sm font-bold text-sf-ink">Accent color</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {ACCENT_OPTIONS.map((option) => {
              const active = accent === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setAccent(option.id)}
                  aria-pressed={active}
                  className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[4px] sf-border px-3 py-2 text-sm font-bold transition-colors ${
                    active
                      ? 'bg-sf-accent text-sf-accent-ink sf-shadow-sm'
                      : 'bg-sf-surface text-sf-ink hover:bg-sf-surface-muted'
                  }`}
                >
                  {active ? (
                    <Check className="h-4 w-4 shrink-0 stroke-[3]" aria-hidden="true" />
                  ) : (
                    <span
                      className={`h-4 w-4 shrink-0 rounded-[2px] border-2 border-sf-border ${option.swatch}`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{option.label}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-sf-ink-muted">
            Changes apply immediately and are saved in this browser.
          </p>
        </div>
      </CardContent>
    </Card>
  );

  const workspaceContent = (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Workspace defaults</CardTitle>
        <CardDescription>
          Choose how your project list and website editor open by default. Saved automatically in this browser.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-bold text-sf-ink">Default project view</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setDefaultProjectView('grid');
                  setPrefsMessage('Default project view set to Grid.');
                }}
                aria-pressed={defaultProjectView === 'grid'}
                className={`flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[4px] sf-border px-3 py-2 text-sm font-bold transition-colors ${
                  defaultProjectView === 'grid'
                    ? 'bg-sf-accent text-sf-accent-ink sf-shadow-sm'
                    : 'bg-sf-surface text-sf-ink hover:bg-sf-surface-muted'
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                Grid
              </button>
              <button
                type="button"
                onClick={() => {
                  setDefaultProjectView('list');
                  setPrefsMessage('Default project view set to List.');
                }}
                aria-pressed={defaultProjectView === 'list'}
                className={`flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[4px] sf-border px-3 py-2 text-sm font-bold transition-colors ${
                  defaultProjectView === 'list'
                    ? 'bg-sf-accent text-sf-accent-ink sf-shadow-sm'
                    : 'bg-sf-surface text-sf-ink hover:bg-sf-surface-muted'
                }`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
                List
              </button>
            </div>
          </div>

          <Select
            label="Default project sort"
            value={defaultProjectSort}
            onChange={(e) => {
              setDefaultProjectSort(e.target.value as ProjectSortOption);
              setPrefsMessage('Default project sort updated.');
            }}
            options={SORT_OPTIONS}
          />
        </div>

        <div className="border-t-2 border-sf-border pt-5 space-y-5">
          <div>
            <p className="mb-2 text-sm font-bold text-sf-ink">Default editor preview size</p>
            <div className="grid grid-cols-3 gap-2 max-w-md">
              {(
                [
                  { id: 'desktop', label: 'Desktop', Icon: Monitor },
                  { id: 'tablet', label: 'Tablet', Icon: Tablet },
                  { id: 'mobile', label: 'Mobile', Icon: Smartphone },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = defaultPreviewViewport === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setDefaultPreviewViewport(id);
                      setPrefsMessage(`Editor will open in ${label} preview by default.`);
                    }}
                    aria-pressed={active}
                    className={`flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[4px] sf-border px-3 py-2 text-xs sm:text-sm font-bold transition-colors ${
                      active
                        ? 'bg-sf-accent text-sf-accent-ink sf-shadow-sm'
                        : 'bg-sf-surface text-sf-ink hover:bg-sf-surface-muted'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <Select
            label="Default visual style for new sites"
            value={defaultPreferredStyle}
            onChange={(e) => {
              setDefaultPreferredStyle(e.target.value as DefaultStylePreset);
              setPrefsMessage('Default generation style updated.');
            }}
            options={STYLE_OPTIONS}
            helperText="Pre-selected whenever you open a project in the editor."
          />
        </div>

        {prefsMessage ? <Alert variant="success" title={prefsMessage} /> : null}

        <div className="border-t-2 border-sf-border pt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-sf-ink-muted">
            Restore theme, accent, view, sort, and editor defaults.
          </p>
          <Button type="button" variant="outline" size="sm" onClick={handleResetPreferences}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const securityContent = (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      <Card className="lg:col-span-7">
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>
            Choose a strong password with at least 8 characters, a letter, and a number.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpdatePassword} noValidate className="space-y-4">
            <Input
              label="New password"
              type={showNewPassword ? 'text' : 'password'}
              value={newPassword}
              autoComplete="new-password"
              onChange={(e) => {
                setNewPassword(e.target.value);
                if (passwordErrors.password) {
                  setPasswordErrors((prev) => ({ ...prev, password: '' }));
                }
              }}
              error={passwordErrors.password || undefined}
              required
              endAdornment={
                <button
                  type="button"
                  onClick={() => setShowNewPassword((prev) => !prev)}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] text-sf-ink-muted hover:text-sf-ink"
                  aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              }
            />
            <Input
              label="Confirm new password"
              type={showNewPassword ? 'text' : 'password'}
              value={confirmPassword}
              autoComplete="new-password"
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                if (passwordErrors.confirmPassword) {
                  setPasswordErrors((prev) => ({ ...prev, confirmPassword: '' }));
                }
              }}
              error={passwordErrors.confirmPassword || undefined}
              required
            />
            {securityError ? <Alert variant="danger" title={securityError} /> : null}
            {securityMessage ? <Alert variant="success" title={securityMessage} /> : null}
            <Button
              type="submit"
              variant="primary"
              isLoading={updatingPassword}
              loadingLabel="Updating…"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              Update password
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card variant="muted" className="lg:col-span-5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShieldCheck className="h-5 w-5 text-sf-ink" aria-hidden="true" />
            Sessions &amp; recovery
          </CardTitle>
          <CardDescription>
            Send a recovery link or sign out of other browsers where your account is active.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            type="button"
            variant="surface"
            className="w-full justify-start"
            isLoading={sendingReset}
            loadingLabel="Sending…"
            onClick={() => void handleSendResetEmail()}
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Send password reset email
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-start"
            isLoading={signingOutOthers}
            loadingLabel="Signing out…"
            onClick={() => void handleSignOutOtherDevices()}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out other devices
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  const accountContent = (
    <div className="space-y-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Workspace summary &amp; export</CardTitle>
          <CardDescription>
            Download a JSON backup of your project list metadata (names, descriptions, statuses, and timestamps).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-y-2 border-sf-border py-4">
            <div>
              <dt className="text-xs text-sf-ink-muted">Total</dt>
              <dd className="mt-1 font-display text-2xl font-extrabold tabular-nums text-sf-ink">
                {counts.all}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-sf-ink-muted">Published</dt>
              <dd className="mt-1 font-display text-2xl font-extrabold tabular-nums text-sf-ink">
                {counts.published}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-sf-ink-muted">Drafts</dt>
              <dd className="mt-1 font-display text-2xl font-extrabold tabular-nums text-sf-ink">
                {counts.draft}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-sf-ink-muted">Archived</dt>
              <dd className="mt-1 font-display text-2xl font-extrabold tabular-nums text-sf-ink">
                {counts.archived}
              </dd>
            </div>
          </dl>

          {accountMessage ? <Alert variant="success" title={accountMessage} /> : null}

          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="primary" onClick={handleDownloadProjectsSummary}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download projects summary
            </Button>
            <Button type="button" variant="outline" onClick={handleResetPreferences}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Clear browser preferences
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Session</CardTitle>
          <CardDescription>
            {isPreview
              ? 'Leave local preview mode and return to the workspace setup screen.'
              : `Currently signed in as ${email}.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button type="button" variant="danger" onClick={() => void onSignOut()}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {isPreview ? 'Exit preview' : 'Sign out'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <Tabs
      ariaLabel="Settings sections"
      activeId={activeTab}
      onChange={(id) => setActiveTab(id as SettingsTabId)}
      items={[
        { id: 'profile', label: 'Profile', content: profileContent },
        { id: 'appearance', label: 'Appearance', content: appearanceContent },
        { id: 'workspace', label: 'Workspace', content: workspaceContent },
        { id: 'security', label: 'Security', content: securityContent },
        { id: 'account', label: 'Account & Data', content: accountContent },
      ]}
    />
  );
}
