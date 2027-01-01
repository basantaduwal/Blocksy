'use client';

import { useState, type FormEvent } from 'react';
import { Check, Layers, Sparkles } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Textarea,
} from '@/src/components/ui';
import { emailInputSchema, promptInputSchema } from '@/src/lib/validations/website';

export interface PrimitivesSectionProps {
  onOpenDialog: () => void;
}

export function PrimitivesSection({ onOpenDialog }: PrimitivesSectionProps) {
  const [isSimulatedLoading, setIsSimulatedLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [category, setCategory] = useState('portfolio');
  const [prompt, setPrompt] = useState('');
  const [promptError, setPromptError] = useState<string | undefined>();
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const handleLoadingTest = () => {
    setIsSimulatedLoading(true);
    window.setTimeout(() => setIsSimulatedLoading(false), 900);
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmittedMessage(null);

    const emailResult = emailInputSchema.safeParse(email);
    const promptResult = promptInputSchema.safeParse(prompt);

    setEmailError(emailResult.success ? undefined : emailResult.error.issues[0]?.message);
    setPromptError(promptResult.success ? undefined : promptResult.error.issues[0]?.message);

    if (emailResult.success && promptResult.success) {
      setSubmittedMessage(
        `Validated ${category} brief for ${emailResult.data} (${promptResult.data.length} characters).`
      );
    }
  };

  const handleReset = () => {
    setEmail('');
    setPrompt('');
    setCategory('portfolio');
    setEmailError(undefined);
    setPromptError(undefined);
    setSubmittedMessage(null);
  };

  return (
    <section id="primitives" className="scroll-mt-24 py-12 border-b-2 border-bs-border">
      <div className="mb-8">
        <p className="text-sm font-semibold text-bs-ink-muted">02. UI Primitives</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold text-bs-ink">
          Reusable Component Library
        </h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-bs-ink-muted">
          Interactive building blocks crafted for keyboards, touchscreens, and high-contrast
          readability. Test button states, live form validation, badges, and modal dialogs directly.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 items-stretch">
        <Card className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Buttons, Badges & Alerts</CardTitle>
            <CardDescription>
              Bold borders, solid fills, and instant tactile press feedback under 150ms.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" onClick={onOpenDialog}>
                Primary Action
              </Button>
              <Button variant="secondary" onClick={handleLoadingTest} isLoading={isSimulatedLoading} loadingLabel="Working…">
                Coral Action
              </Button>
              <Button variant="mint" onClick={onOpenDialog}>
                Mint
              </Button>
              <Button variant="lavender" onClick={onOpenDialog}>
                Lavender
              </Button>
              <Button variant="surface" onClick={onOpenDialog}>
                Surface
              </Button>
              <Button variant="outline" onClick={onOpenDialog}>
                Outline
              </Button>
              <Button variant="danger" onClick={onOpenDialog}>
                Danger
              </Button>
              <Button variant="primary" disabled>
                Disabled
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t-2 border-bs-border pt-5">
              <Badge variant="neutral">Draft</Badge>
              <Badge variant="accent">Active</Badge>
              <Badge variant="secondary">Coral</Badge>
              <Badge variant="mint">
                <Check className="h-3 w-3" aria-hidden="true" />
                Mint
              </Badge>
              <Badge variant="lavender">Lavender</Badge>
              <Badge variant="warning">Pending</Badge>
              <Badge variant="danger">Error</Badge>
            </div>

            <div className="space-y-3 border-t-2 border-bs-border pt-5">
              <Alert variant="info" title="Accessible feedback">
                Status banners pair distinct surface tokens with icons and semantic ARIA roles.
              </Alert>
              <Alert variant="warning" title="Unsaved changes">
                You have edits in the visual canvas. Save a new version before switching snapshots.
              </Alert>
              <Alert variant="success" title="Export ready">
                Standalone Vite + React + Tailwind ZIP archive passed validation and is ready to run.
              </Alert>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Validated Form Controls</CardTitle>
            <CardDescription>
              Live Zod validation demo wiring Input, Select, and Textarea primitives with
              accessible error announcements.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
              <Input
                label="Workspace email"
                type="email"
                placeholder="alex@studio.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(undefined);
                }}
                error={emailError}
                helperText="Validated with emailInputSchema on submit."
                required
              />

              <Select
                label="Website category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={[
                  { value: 'portfolio', label: 'Portfolio & Creative' },
                  { value: 'saas', label: 'SaaS Product Launch' },
                  { value: 'agency', label: 'Design Agency' },
                  { value: 'restaurant', label: 'Local Business / Cafe' },
                ]}
              />

              <Textarea
                label="Sample website prompt"
                placeholder="Describe the sections, tone, and goals for a website..."
                rows={3}
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  if (promptError) setPromptError(undefined);
                }}
                error={promptError}
                helperText="Requires at least 10 characters."
                required
              />

              {submittedMessage ? (
                <Alert variant="success" title="Validation passed">
                  {submittedMessage}
                </Alert>
              ) : null}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button type="submit" variant="primary">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Validate Form
                </Button>
                <Button type="button" variant="outline" onClick={handleReset}>
                  Reset
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-3 items-stretch">
        <Card variant="secondary" className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Coral Card</CardTitle>
            <CardDescription className="text-bs-secondary-ink/85">
              High-contrast Coral secondary surface for creative highlights and callouts.
            </CardDescription>
          </CardHeader>
          <CardFooter className="border-bs-secondary-ink/40">
            <span className="text-xs font-semibold text-bs-secondary-ink">#FF8A5B</span>
            <span className="font-mono text-xs font-semibold text-bs-secondary-ink">AAA</span>
          </CardFooter>
        </Card>

        <Card variant="mint" className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Mint Card</CardTitle>
            <CardDescription className="text-bs-mint-ink/85">
              Fresh Mint accent block ideal for verified states and completion milestones.
            </CardDescription>
          </CardHeader>
          <CardFooter className="border-bs-mint-ink/40">
            <span className="text-xs font-semibold text-bs-mint-ink">#A8E6CF</span>
            <Layers className="h-4 w-4 text-bs-mint-ink" aria-hidden="true" />
          </CardFooter>
        </Card>

        <Card variant="lavender" className="flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Lavender Card</CardTitle>
            <CardDescription className="text-bs-lavender-ink/85">
              Bold Lavender surface for featured templates, tips, and inspector panels.
            </CardDescription>
          </CardHeader>
          <CardFooter className="border-bs-lavender-ink/40">
            <span className="text-xs font-semibold text-bs-lavender-ink">#B8A1FF</span>
            <span className="font-mono text-xs font-semibold text-bs-lavender-ink">AAA</span>
          </CardFooter>
        </Card>
      </div>
    </section>
  );
}
