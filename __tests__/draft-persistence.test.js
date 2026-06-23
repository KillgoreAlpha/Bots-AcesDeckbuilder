/**
 * Tests for edit-mode draft persistence in the deck-builder.
 * These tests exercise the localStorage save/restore/clear behaviour
 * added to pages/deck-builder.tsx in Task 4.
 */

jest.mock('../components/ui/CardTooltip', () => ({
  CardTooltipProvider: ({ children }) => children,
  useCardTooltip: () => ({ showTooltip: jest.fn(), hideTooltip: jest.fn() }),
}));

const mockRouter = {
  query: { deckId: 'deck-123' },
  isReady: true,
  push: jest.fn(),
  pathname: '/deck-builder',
  replace: jest.fn(),
};

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));

jest.mock('next-auth/react', () => ({
  useSession: jest.fn(),
  signIn: jest.fn(),
  signOut: jest.fn(),
}));

jest.mock('../lib/prisma', () => ({}));

const mockBusPublish = jest.fn();

const mockSession = {
  data: { user: { id: 'user-1', name: 'Test User', email: 'test@example.com' } },
  status: 'authenticated',
};

beforeAll(() => {
  if (typeof window !== 'undefined') {
    window.bus = {
      publish: (...args) => mockBusPublish(...args),
      subscribe: jest.fn(() => jest.fn()),
    };
  }
});

import React from 'react';
import { render, screen, waitFor, fireEvent, cleanup } from '@testing-library/react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import DeckBuilder from '../pages/deck-builder';

// Helper: build a minimal valid draft payload
function makeDraft(overrides = {}) {
  return {
    deckCards: [],
    pilotRank: 2,
    selectedTerrainId: null,
    deckTitle: 'Draft Title',
    deckDescription: 'Draft desc',
    supportUnitSlots: [],
    savedAt: Date.now(),
    ...overrides,
  };
}

function setupFetch(deckOverrides = {}) {
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          id: 'deck-123',
          title: 'Server Title',
          description: 'Server desc',
          pilotRank: 1,
          isPublic: false,
          deckCards: [],
          supportUnitSlots: [],
          ...deckOverrides,
        }),
    })
  );
}

describe('Edit mode draft persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    mockBusPublish.mockReset();
    mockRouter.push.mockReset();
    mockRouter.replace.mockReset();
    useRouter.mockReturnValue(mockRouter);
    useSession.mockReturnValue(mockSession);
    setupFetch();
  });

  afterEach(() => {
    cleanup();
    jest.restoreAllMocks();
  });

  test('draft save writes to bna_deck_draft_<id> in edit mode', async () => {
    render(<DeckBuilder />);

    // Wait for loadDeck to complete
    await waitFor(() => {
      expect(mockBusPublish).toHaveBeenCalledWith('alert', expect.anything());
    });

    // After load, the save effect should write the draft
    await waitFor(() => {
      const raw = localStorage.getItem('bna_deck_draft_deck-123');
      expect(raw).not.toBeNull();
    });

    const draft = JSON.parse(localStorage.getItem('bna_deck_draft_deck-123'));
    expect(typeof draft.savedAt).toBe('number');
  });

  test('draft restore: if fresh draft exists, state is overwritten and success alert fires', async () => {
    // Pre-seed a fresh draft
    const freshDraft = makeDraft({
      deckTitle: 'Restored Title',
      pilotRank: 3,
    });
    localStorage.setItem('bna_deck_draft_deck-123', JSON.stringify(freshDraft));

    render(<DeckBuilder />);

    await waitFor(() => {
      expect(mockBusPublish).toHaveBeenCalledWith(
        'alert',
        expect.objectContaining({ type: 'success', message: expect.stringContaining('restored') })
      );
    });
  });

  test('draft restore: stale draft (>=1 hour) is not restored and is removed', async () => {
    const staleDraft = makeDraft({
      deckTitle: 'Stale Title',
      savedAt: Date.now() - 61 * 60 * 1000, // 61 minutes ago
    });
    localStorage.setItem('bna_deck_draft_deck-123', JSON.stringify(staleDraft));

    render(<DeckBuilder />);

    // Wait for loadDeck to complete (normal "Loaded deck" alert)
    await waitFor(() => {
      expect(mockBusPublish).toHaveBeenCalledWith(
        'alert',
        expect.objectContaining({ message: expect.stringContaining('Loaded deck') })
      );
    });

    // Stale draft should have been removed (though save effect may have re-written a fresh one)
    const stored = localStorage.getItem('bna_deck_draft_deck-123');
    if (stored) {
      // If written back by the save effect, it should NOT have the stale timestamp
      const parsed = JSON.parse(stored);
      expect(parsed.savedAt).toBeGreaterThan(Date.now() - 60 * 60 * 1000);
    }

    // Should NOT have published the "restored" alert
    expect(mockBusPublish).not.toHaveBeenCalledWith(
      'alert',
      expect.objectContaining({ message: expect.stringContaining('restored') })
    );
  });

  test('draft restore: if no draft exists, server state is loaded unchanged', async () => {
    render(<DeckBuilder />);

    // Should have published the normal "Loaded deck" alert (not "restored")
    await waitFor(() => {
      expect(mockBusPublish).toHaveBeenCalledWith(
        'alert',
        expect.objectContaining({ message: expect.stringContaining('Loaded deck') })
      );
    });

    expect(mockBusPublish).not.toHaveBeenCalledWith(
      'alert',
      expect.objectContaining({ message: expect.stringContaining('restored') })
    );
  });

  test('draft clear: successful save removes bna_deck_draft_<id>', async () => {
    // Pre-seed a draft
    localStorage.setItem('bna_deck_draft_deck-123', JSON.stringify(makeDraft()));

    render(<DeckBuilder />);

    // Wait for component to fully load (fresh draft → restored alert)
    await waitFor(() => {
      expect(mockBusPublish).toHaveBeenCalledWith('alert', expect.anything());
    });

    // Mock fetch for the save call too
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ id: 'deck-123' }),
      })
    );

    // Find and click the save/update button (in edit mode it says "Update Deck")
    const saveButton = await screen.findByRole('button', { name: /update deck/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(localStorage.getItem('bna_deck_draft_deck-123')).toBeNull();
    });
  });
});
