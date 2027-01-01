'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Layers,
  Palette,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/src/components/ui';
import { formatSectionTypeLabel } from '@/src/components/website-renderer/utils';
import { SECTION_TYPE_CATALOG } from '@/src/lib/editor/schema-ops';
import type { SectionType, WebsiteSchema } from '@/src/types/website';

export interface SectionListPanelProps {
  schema: WebsiteSchema;
  selectedSectionId: string | null;
  inspectorMode: 'section' | 'theme';
  onSelectSection: (sectionId: string) => void;
  onOpenThemeInspector: () => void;
  onMoveSection: (sectionId: string, direction: 'up' | 'down') => void;
  onDuplicateSection: (sectionId: string) => void;
  onDeleteSection: (sectionId: string) => void;
  onAddSection: (type: SectionType) => void;
}

export function SectionListPanel({
  schema,
  selectedSectionId,
  inspectorMode,
  onSelectSection,
  onOpenThemeInspector,
  onMoveSection,
  onDuplicateSection,
  onDeleteSection,
  onAddSection,
}: SectionListPanelProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <div className="flex h-full flex-col">
      {/* Global Theme Quick Access */}
      <div className="p-4 border-b-2 border-bs-border">
        <button
          type="button"
          onClick={onOpenThemeInspector}
          aria-pressed={inspectorMode === 'theme'}
          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[4px] border-2 px-3 py-2.5 text-left transition-colors ${
            inspectorMode === 'theme'
              ? 'border-bs-border bg-bs-accent text-bs-accent-ink bs-shadow-sm'
              : 'border-bs-border bg-bs-canvas text-bs-ink hover:bg-bs-surface-muted'
          }`}
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <Palette className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-xs font-extrabold leading-tight truncate">
                Site &amp; Theme
              </span>
              <span className="block text-[11px] opacity-75 capitalize truncate">
                {schema.theme.style} · {schema.theme.borderRadius} radius
              </span>
            </span>
          </span>
          <span
            className="h-5 w-5 shrink-0 rounded-[3px] border border-[#171717]"
            style={{ backgroundColor: schema.theme.primaryColor }}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Sections List Header */}
      <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-bs-ink-muted">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          Sections
          <span className="font-mono tabular-nums">({schema.sections.length})</span>
        </span>
        <Button
          type="button"
          variant={pickerOpen ? 'surface' : 'primary'}
          size="sm"
          className="h-7 px-2.5 text-xs"
          onClick={() => setPickerOpen((prev) => !prev)}
          disabled={!pickerOpen && schema.sections.length >= 20}
        >
          {pickerOpen ? (
            <>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Close
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add
            </>
          )}
        </Button>
      </div>

      {/* Inline Add-Section Catalog */}
      {pickerOpen ? (
        <div className="mx-4 mb-3 rounded-[4px] bs-border bg-bs-canvas p-2.5 space-y-1.5 max-h-72 overflow-y-auto">
          <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-bs-ink-muted">
            Insert section
          </p>
          <div className="grid grid-cols-1 gap-1.5">
            {SECTION_TYPE_CATALOG.map((entry) => (
              <button
                key={entry.type}
                type="button"
                onClick={() => {
                  onAddSection(entry.type);
                  setPickerOpen(false);
                }}
                className="cursor-pointer rounded-[4px] border-2 border-bs-border bg-bs-surface px-2.5 py-2 text-left transition-colors hover:bg-bs-accent hover:text-bs-accent-ink"
              >
                <span className="block text-xs font-bold leading-tight">{entry.label}</span>
                <span className="mt-0.5 block text-[11px] opacity-75 leading-snug">
                  {entry.description}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Reorderable Sections */}
      <ul className="flex-1 space-y-2 overflow-y-auto px-4 pb-4">
        {schema.sections.map((section, idx) => {
          const isSelected = inspectorMode === 'section' && selectedSectionId === section.id;
          const isFirst = idx === 0;
          const isLast = idx === schema.sections.length - 1;
          const label = section.content.heading || formatSectionTypeLabel(section.type);

          return (
            <li
              key={section.id}
              className={`rounded-[4px] border-2 transition-colors ${
                isSelected
                  ? 'border-bs-border bg-bs-accent text-bs-accent-ink bs-shadow-sm'
                  : 'border-bs-border bg-bs-canvas text-bs-ink hover:bg-bs-surface-muted'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectSection(section.id)}
                aria-pressed={isSelected}
                className="flex w-full cursor-pointer items-start gap-2.5 px-3 pt-2.5 pb-1.5 text-left"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] border border-current/40 font-mono text-[10px] font-bold tabular-nums">
                  {idx + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-extrabold uppercase tracking-wide opacity-80">
                    {formatSectionTypeLabel(section.type)}
                  </span>
                  <span className="block truncate text-xs font-semibold leading-snug">
                    {label}
                  </span>
                </span>
              </button>

              <div className="flex items-center justify-end gap-1 border-t border-current/15 px-2 py-1">
                <button
                  type="button"
                  disabled={isFirst}
                  onClick={() => onMoveSection(section.id, 'up')}
                  aria-label={`Move ${formatSectionTypeLabel(section.type)} section up`}
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[3px] hover:bg-black/10 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={isLast}
                  onClick={() => onMoveSection(section.id, 'down')}
                  aria-label={`Move ${formatSectionTypeLabel(section.type)} section down`}
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[3px] hover:bg-black/10 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={schema.sections.length >= 20}
                  onClick={() => onDuplicateSection(section.id)}
                  aria-label={`Duplicate ${formatSectionTypeLabel(section.type)} section`}
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[3px] hover:bg-black/10 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={schema.sections.length <= 1}
                  onClick={() => onDeleteSection(section.id)}
                  aria-label={`Delete ${formatSectionTypeLabel(section.type)} section`}
                  className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[3px] hover:bg-black/10 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
