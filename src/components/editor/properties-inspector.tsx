'use client';

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Palette,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Badge, Button, Input, Select, Textarea } from '@/src/components/ui';
import { formatSectionTypeLabel } from '@/src/components/website-renderer/utils';
import { WEBSITE_STYLE_PRESETS } from '@/src/lib/ai/schema';
import { EDITOR_FONT_PRESETS } from '@/src/lib/editor/schema-ops';
import type {
  WebsiteBorderRadius,
  WebsiteButton,
  WebsiteSchema,
  WebsiteSection,
  WebsiteSectionContent,
  WebsiteSectionItem,
  WebsiteSiteMeta,
  WebsiteThemeConfig,
  WebsiteThemeStyle,
} from '@/src/types/website';

export interface PropertiesInspectorProps {
  schema: WebsiteSchema;
  selectedSection: WebsiteSection | null;
  mode: 'section' | 'theme';
  onModeChange: (mode: 'section' | 'theme') => void;
  onUpdateSection: (sectionId: string, updater: (section: WebsiteSection) => WebsiteSection) => void;
  onUpdateContent: (sectionId: string, patch: Partial<WebsiteSectionContent>) => void;
  onUpdateItem: (sectionId: string, itemIndex: number, patch: Partial<WebsiteSectionItem>) => void;
  onAddItem: (sectionId: string) => void;
  onRemoveItem: (sectionId: string, itemIndex: number) => void;
  onMoveItem: (sectionId: string, itemIndex: number, direction: 'up' | 'down') => void;
  onUpdateSite: (patch: Partial<WebsiteSiteMeta>) => void;
  onUpdateTheme: (patch: Partial<WebsiteThemeConfig>) => void;
  onRequestAiEdit?: (sectionId: string) => void;
}

const STYLE_SELECT_OPTIONS = WEBSITE_STYLE_PRESETS.map((preset) => ({
  value: preset.id,
  label: preset.label,
}));

const RADIUS_SELECT_OPTIONS: { value: WebsiteBorderRadius; label: string }[] = [
  { value: 'none', label: 'Sharp (0px)' },
  { value: 'small', label: 'Subtle (4px)' },
  { value: 'medium', label: 'Rounded (10px)' },
  { value: 'large', label: 'Soft (20px)' },
];

const FONT_SELECT_OPTIONS = EDITOR_FONT_PRESETS.map((font) => ({
  value: font,
  label: font,
}));

const BUTTON_VARIANT_OPTIONS = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'outline', label: 'Outline' },
];

function ColorField({
  id,
  label,
  value,
  fallback,
  onChange,
  onReset,
}: {
  id: string;
  label: string;
  value?: string;
  fallback: string;
  onChange: (hex: string) => void;
  onReset?: () => void;
}) {
  const pickerValue = /^#([0-9a-fA-F]{6})$/.test(value ?? '') ? (value as string) : fallback;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-bold text-sf-ink">
          {label}
        </label>
        {onReset && value ? (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-sf-ink-muted hover:text-sf-ink"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Inherit
          </button>
        ) : null}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} color picker`}
          value={pickerValue}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-10 shrink-0 cursor-pointer rounded-[4px] border-2 border-sf-border bg-sf-surface p-0.5"
        />
        <Input
          id={id}
          value={value ?? ''}
          placeholder={fallback}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 min-h-9 py-1.5 font-mono text-xs"
        />
      </div>
    </div>
  );
}

function ButtonEditor({
  title,
  button,
  idPrefix,
  onChange,
  onRemove,
  onAdd,
}: {
  title: string;
  button?: WebsiteButton;
  idPrefix: string;
  onChange: (next: WebsiteButton) => void;
  onRemove: () => void;
  onAdd: () => void;
}) {
  if (!button) {
    return (
      <div className="flex items-center justify-between rounded-[4px] border-2 border-dashed border-sf-border/50 px-3 py-2">
        <span className="text-xs font-semibold text-sf-ink-muted">{title}</span>
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-sf-ink hover:underline"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-[4px] sf-border bg-sf-canvas p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-sf-ink">{title}</span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${title}`}
          className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-sf-ink-muted hover:text-sf-danger"
        >
          <Trash2 className="h-3 w-3" aria-hidden="true" />
          Remove
        </button>
      </div>
      <Input
        id={`${idPrefix}-label`}
        label="Label"
        value={button.label}
        onChange={(e) => onChange({ ...button, label: e.target.value })}
        className="h-9 min-h-9 py-1.5 text-xs"
      />
      <Input
        id={`${idPrefix}-href`}
        label="Link target"
        value={button.href}
        placeholder="#contact"
        onChange={(e) => onChange({ ...button, href: e.target.value })}
        className="h-9 min-h-9 py-1.5 font-mono text-xs"
      />
      <Select
        id={`${idPrefix}-variant`}
        label="Style"
        options={BUTTON_VARIANT_OPTIONS}
        value={button.variant ?? 'primary'}
        onChange={(e) =>
          onChange({ ...button, variant: e.target.value as WebsiteButton['variant'] })
        }
        className="h-9 min-h-9 py-1.5 text-xs"
      />
    </div>
  );
}

export function PropertiesInspector({
  schema,
  selectedSection,
  mode,
  onModeChange,
  onUpdateSection,
  onUpdateContent,
  onUpdateItem,
  onAddItem,
  onRemoveItem,
  onMoveItem,
  onUpdateSite,
  onUpdateTheme,
  onRequestAiEdit,
}: PropertiesInspectorProps) {
  const items = selectedSection?.content.items ?? [];

  return (
    <div className="flex h-full flex-col bg-sf-surface">
      {/* Mode Switcher */}
      <div className="border-b-2 border-sf-border p-3">
        <div
          role="tablist"
          aria-label="Inspector mode"
          className="grid grid-cols-2 gap-1.5 rounded-[4px] sf-border bg-sf-canvas p-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={mode === 'section'}
            onClick={() => onModeChange('section')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-xs font-bold transition-colors ${
              mode === 'section'
                ? 'bg-sf-ink text-sf-canvas'
                : 'text-sf-ink-muted hover:text-sf-ink'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Section
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={mode === 'theme'}
            onClick={() => onModeChange('theme')}
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-xs font-bold transition-colors ${
              mode === 'theme'
                ? 'bg-sf-ink text-sf-canvas'
                : 'text-sf-ink-muted hover:text-sf-ink'
            }`}
          >
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
            Theme
          </button>
        </div>
      </div>

      {/* Inspector Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {mode === 'theme' ? (
          <>
            <div className="space-y-3 border-b-2 border-sf-border/30 pb-5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-sf-ink-muted">
                Site Details
              </h2>
              <Input
                id="site-name"
                label="Site name"
                value={schema.site.name}
                maxLength={80}
                onChange={(e) => onUpdateSite({ name: e.target.value })}
                className="h-9 min-h-9 py-1.5 text-sm"
              />
              <Input
                id="site-type"
                label="Category"
                value={schema.site.type}
                maxLength={60}
                onChange={(e) => onUpdateSite({ type: e.target.value })}
                className="h-9 min-h-9 py-1.5 text-sm"
              />
              <Input
                id="site-tagline"
                label="Tagline"
                value={schema.site.tagline ?? ''}
                maxLength={140}
                onChange={(e) =>
                  onUpdateSite({ tagline: e.target.value || undefined })
                }
                className="h-9 min-h-9 py-1.5 text-sm"
              />
              <Textarea
                id="site-description"
                label="Meta description"
                rows={3}
                maxLength={300}
                value={schema.site.description}
                onChange={(e) => onUpdateSite({ description: e.target.value })}
                className="text-xs"
              />
            </div>

            <div className="space-y-3 border-b-2 border-sf-border/30 pb-5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-sf-ink-muted">
                Visual Style
              </h2>
              <Select
                id="theme-style"
                label="Style preset"
                options={STYLE_SELECT_OPTIONS}
                value={schema.theme.style}
                onChange={(e) =>
                  onUpdateTheme({ style: e.target.value as WebsiteThemeStyle })
                }
                className="h-9 min-h-9 py-1.5 text-sm"
              />
              <Select
                id="theme-radius"
                label="Corner radius"
                options={RADIUS_SELECT_OPTIONS}
                value={schema.theme.borderRadius}
                onChange={(e) =>
                  onUpdateTheme({ borderRadius: e.target.value as WebsiteBorderRadius })
                }
                className="h-9 min-h-9 py-1.5 text-sm"
              />
              <Select
                id="theme-font-heading"
                label="Heading font"
                options={FONT_SELECT_OPTIONS}
                value={
                  EDITOR_FONT_PRESETS.includes(schema.theme.fontHeading)
                    ? schema.theme.fontHeading
                    : 'DM Sans'
                }
                onChange={(e) => onUpdateTheme({ fontHeading: e.target.value })}
                className="h-9 min-h-9 py-1.5 text-sm"
              />
              <Select
                id="theme-font-body"
                label="Body font"
                options={FONT_SELECT_OPTIONS}
                value={
                  EDITOR_FONT_PRESETS.includes(schema.theme.fontBody)
                    ? schema.theme.fontBody
                    : 'DM Sans'
                }
                onChange={(e) => onUpdateTheme({ fontBody: e.target.value })}
                className="h-9 min-h-9 py-1.5 text-sm"
              />
            </div>

            <div className="space-y-3">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-sf-ink-muted">
                Palette
              </h2>
              <ColorField
                id="theme-primary"
                label="Primary accent"
                value={schema.theme.primaryColor}
                fallback="#1E3A8A"
                onChange={(hex) => onUpdateTheme({ primaryColor: hex })}
              />
              <ColorField
                id="theme-bg"
                label="Background"
                value={schema.theme.backgroundColor}
                fallback="#FAFAF7"
                onChange={(hex) => onUpdateTheme({ backgroundColor: hex })}
              />
              <ColorField
                id="theme-text"
                label="Body text"
                value={schema.theme.textColor}
                fallback="#171717"
                onChange={(hex) => onUpdateTheme({ textColor: hex })}
              />
            </div>
          </>
        ) : !selectedSection ? (
          <div className="py-10 text-center space-y-2">
            <p className="font-display text-sm font-bold text-sf-ink">No section selected</p>
            <p className="text-xs text-sf-ink-muted">
              Click any section in the left list or directly on the preview canvas to edit it.
            </p>
          </div>
        ) : (
          <>
            {/* Section Identity & Layout */}
            <div className="space-y-3 border-b-2 border-sf-border/30 pb-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="accent">
                  {formatSectionTypeLabel(selectedSection.type)}
                </Badge>
                <span className="font-mono text-[11px] text-sf-ink-muted truncate">
                  #{selectedSection.id}
                </span>
              </div>

              {onRequestAiEdit ? (
                <Button
                  type="button"
                  variant="surface"
                  size="sm"
                  className="w-full justify-center text-xs"
                  onClick={() => onRequestAiEdit(selectedSection.id)}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit this section with AI
                </Button>
              ) : null}

              {/* Alignment */}
              <div className="space-y-1">
                <span className="text-xs font-bold text-sf-ink">Alignment</span>
                <div
                  role="group"
                  aria-label="Section text alignment"
                  className="grid grid-cols-3 gap-1 rounded-[4px] sf-border bg-sf-canvas p-0.5"
                >
                  {(
                    [
                      { id: 'left', label: 'Left align', Icon: AlignLeft },
                      { id: 'center', label: 'Center align', Icon: AlignCenter },
                      { id: 'right', label: 'Right align', Icon: AlignRight },
                    ] as const
                  ).map(({ id, label, Icon }) => {
                    const active = (selectedSection.alignment ?? 'left') === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-label={label}
                        aria-pressed={active}
                        onClick={() =>
                          onUpdateSection(selectedSection.id, (section) => ({
                            ...section,
                            alignment: id,
                          }))
                        }
                        className={`inline-flex h-8 cursor-pointer items-center justify-center rounded-[3px] transition-colors ${
                          active
                            ? 'bg-sf-ink text-sf-canvas'
                            : 'text-sf-ink-muted hover:text-sf-ink'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <ColorField
                id={`section-bg-${selectedSection.id}`}
                label="Section background"
                value={selectedSection.background}
                fallback={schema.theme.backgroundColor}
                onChange={(hex) =>
                  onUpdateSection(selectedSection.id, (section) => ({
                    ...section,
                    background: hex,
                  }))
                }
                onReset={() =>
                  onUpdateSection(selectedSection.id, (section) => ({
                    ...section,
                    background: undefined,
                  }))
                }
              />
            </div>

            {/* Content Fields */}
            <div className="space-y-3 border-b-2 border-sf-border/30 pb-5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-sf-ink-muted">
                Copy
              </h2>
              <Input
                id={`heading-${selectedSection.id}`}
                label="Heading"
                value={selectedSection.content.heading ?? ''}
                maxLength={160}
                onChange={(e) =>
                  onUpdateContent(selectedSection.id, {
                    heading: e.target.value || undefined,
                  })
                }
                className="h-9 min-h-9 py-1.5 text-sm"
              />
              <Input
                id={`subheading-${selectedSection.id}`}
                label="Eyebrow / subheading"
                value={selectedSection.content.subheading ?? ''}
                maxLength={220}
                onChange={(e) =>
                  onUpdateContent(selectedSection.id, {
                    subheading: e.target.value || undefined,
                  })
                }
                className="h-9 min-h-9 py-1.5 text-sm"
              />
              <Textarea
                id={`desc-${selectedSection.id}`}
                label="Description"
                rows={3}
                maxLength={1200}
                value={selectedSection.content.description ?? ''}
                onChange={(e) =>
                  onUpdateContent(selectedSection.id, {
                    description: e.target.value || undefined,
                  })
                }
                className="text-xs"
              />
              {selectedSection.type === 'hero' ? (
                <Input
                  id={`image-url-${selectedSection.id}`}
                  label="Hero image URL (optional)"
                  placeholder="https://..."
                  value={selectedSection.content.imageUrl ?? ''}
                  onChange={(e) =>
                    onUpdateContent(selectedSection.id, {
                      imageUrl: e.target.value || undefined,
                    })
                  }
                  className="h-9 min-h-9 py-1.5 font-mono text-xs"
                />
              ) : null}
            </div>

            {/* Buttons */}
            <div className="space-y-3 border-b-2 border-sf-border/30 pb-5">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-sf-ink-muted">
                Buttons
              </h2>
              <ButtonEditor
                title="Primary button"
                button={selectedSection.content.button}
                idPrefix={`btn1-${selectedSection.id}`}
                onChange={(next) => onUpdateContent(selectedSection.id, { button: next })}
                onRemove={() => onUpdateContent(selectedSection.id, { button: undefined })}
                onAdd={() =>
                  onUpdateContent(selectedSection.id, {
                    button: { label: 'Get Started', href: '#contact', variant: 'primary' },
                  })
                }
              />
              <ButtonEditor
                title="Secondary button"
                button={selectedSection.content.secondaryButton}
                idPrefix={`btn2-${selectedSection.id}`}
                onChange={(next) =>
                  onUpdateContent(selectedSection.id, { secondaryButton: next })
                }
                onRemove={() =>
                  onUpdateContent(selectedSection.id, { secondaryButton: undefined })
                }
                onAdd={() =>
                  onUpdateContent(selectedSection.id, {
                    secondaryButton: { label: 'Learn More', href: '#about', variant: 'outline' },
                  })
                }
              />
            </div>

            {/* Repeating Items Editor */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-sf-ink-muted">
                  Items ({items.length})
                </h2>
                <Button
                  type="button"
                  variant="surface"
                  size="sm"
                  className="h-7 px-2.5 text-xs"
                  disabled={items.length >= 24}
                  onClick={() => onAddItem(selectedSection.id)}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add item
                </Button>
              </div>

              {items.length === 0 ? (
                <p className="text-xs text-sf-ink-muted">
                  Add cards, links, pricing tiers, quotes, or FAQ entries to this section.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {items.map((item, idx) => (
                    <div
                      key={`${selectedSection.id}-item-edit-${idx}`}
                      className="rounded-[4px] sf-border bg-sf-canvas p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-sf-ink-muted">
                          #{idx + 1}
                        </span>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onMoveItem(selectedSection.id, idx, 'up')}
                            aria-label={`Move item ${idx + 1} up`}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[3px] hover:bg-sf-surface-muted disabled:opacity-30"
                          >
                            <ArrowUp className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === items.length - 1}
                            onClick={() => onMoveItem(selectedSection.id, idx, 'down')}
                            aria-label={`Move item ${idx + 1} down`}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[3px] hover:bg-sf-surface-muted disabled:opacity-30"
                          >
                            <ArrowDown className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(selectedSection.id, idx)}
                            aria-label={`Remove item ${idx + 1}`}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[3px] hover:bg-sf-surface-muted text-sf-ink-muted hover:text-sf-danger"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <Input
                        id={`item-title-${selectedSection.id}-${idx}`}
                        label="Title"
                        value={item.title}
                        maxLength={120}
                        onChange={(e) =>
                          onUpdateItem(selectedSection.id, idx, { title: e.target.value })
                        }
                        className="h-9 min-h-9 px-2.5 py-1.5 text-xs"
                      />
                      <Textarea
                        id={`item-desc-${selectedSection.id}-${idx}`}
                        label="Description"
                        rows={4}
                        maxLength={500}
                        value={item.description}
                        onChange={(e) =>
                          onUpdateItem(selectedSection.id, idx, { description: e.target.value })
                        }
                        className="min-h-[92px] px-2.5 py-2 text-xs leading-relaxed"
                      />
                      <Input
                        id={`item-meta-${selectedSection.id}-${idx}`}
                        label={selectedSection.type === 'navbar' ? 'Link' : 'Meta'}
                        value={item.meta ?? ''}
                        maxLength={80}
                        placeholder={selectedSection.type === 'navbar' ? '#about' : 'Optional'}
                        onChange={(e) =>
                          onUpdateItem(selectedSection.id, idx, {
                            meta: e.target.value || undefined,
                          })
                        }
                        className="h-9 min-h-9 px-2.5 py-1.5 text-xs"
                      />
                      <Input
                        id={`item-price-${selectedSection.id}-${idx}`}
                        label="Price"
                        value={item.price ?? ''}
                        maxLength={40}
                        placeholder="Optional"
                        onChange={(e) =>
                          onUpdateItem(selectedSection.id, idx, {
                            price: e.target.value || undefined,
                          })
                        }
                        className="h-9 min-h-9 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
