// components/deck-builder/PersistentHeader.tsx
import React from 'react';
import { ExportMenu } from '../export/ExportMenu';
import type { DeckWithCards } from '../../lib/exportUtils';

interface PersistentHeaderProps {
  deckTitle: string;
  setDeckTitle: (title: string) => void;
  hasUnsavedChanges: boolean;
  isSaving: boolean;
  isEditMode: boolean;
  loadedDeck: any;
  loadedDeckId: string | null;
  onSave: () => void;
  onCancel: () => void;
}

export function PersistentHeader({
  deckTitle,
  setDeckTitle,
  hasUnsavedChanges,
  isSaving,
  isEditMode,
  loadedDeck,
  loadedDeckId,
  onSave,
  onCancel,
}: PersistentHeaderProps) {
  return (
    <div className="bg-cs-panel border-b shadow-sm px-4 py-3 mb-6">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={deckTitle}
          onChange={(e) => setDeckTitle(e.target.value)}
          className="border rounded px-3 py-1.5 text-lg font-bold flex-1 min-w-[200px] bg-cs-surface text-cs-fg"
          placeholder="Deck name"
        />
        {hasUnsavedChanges && (
          <span className="bg-cs-surface text-primary px-3 py-1 rounded border border-primary text-sm font-semibold whitespace-nowrap">
            ⚠ Unsaved Changes
          </span>
        )}
        <div className="flex gap-2 ml-auto">
          {isEditMode && loadedDeck && (
            <ExportMenu deck={loadedDeck as DeckWithCards} />
          )}
          <button
            onClick={onCancel}
            disabled={isSaving}
            className="bg-cs-muted text-cs-fg font-bold py-1.5 px-4 rounded hover:bg-cs-muted disabled:bg-cs-raised disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            disabled={isSaving}
            className="bg-primary text-white font-bold py-1.5 px-4 rounded hover:opacity-80 disabled:bg-cs-muted disabled:cursor-not-allowed"
          >
            {isSaving ? 'Saving...' : isEditMode ? 'Update Deck' : 'Save Deck'}
          </button>
        </div>
      </div>
    </div>
  );
}
