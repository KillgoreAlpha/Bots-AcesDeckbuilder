/**
 * @jest-environment jsdom
 */

import { render, screen, act, fireEvent } from '@testing-library/react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import DeckListing from '../pages/decks/[id]';

jest.mock('next-auth/react', () => ({
  useSession: jest.fn(),
}));

jest.mock('next-auth/jwt', () => ({
  getToken: jest.fn().mockResolvedValue(null),
}));

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));

jest.mock('../components/export/ExportMenu', () => ({
  ExportMenu: () => null,
}));

jest.mock('../components/social/LikeButton', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../components/ui/BotsAndAcesCard', () => ({
  BotsAndAcesCard: () => null,
}));

jest.mock('../components/DeckStats', () => ({
  __esModule: true,
  default: () => null,
}));

global.window.bus = { publish: jest.fn() };

// DeckListing's "re-fetch on pagination" effect (deps: [currentCount,
// router.isReady, router.query.id]) fires on mount too, since router.isReady/
// query.id are already set by the mocked useRouter. Wrapping render in an
// async act() + a macrotask yield flushes that mocked-fetch chain before the
// test body continues — same pattern as __tests__/deck-builder-ui.test.js.
const flushPromises = () => new Promise(resolve => setTimeout(resolve, 0));

async function renderDeckListing(deckProp) {
  let utils;
  await act(async () => {
    utils = render(<DeckListing deck={deckProp} />);
    await flushPromises();
  });
  return utils;
}

const mockDeck = {
  id: 'deck-abc',
  title: 'Enemy Deck',
  description: 'Not mine',
  userId: 'other-user-456',
  pilotRank: 3,
  totalBuildPoints: 300,
  isLegal: true,
  likes: 0,
  deckCards: [],
  _count: { deckCards: 0 },
};

const ownDeck = {
  id: 'deck-xyz',
  title: 'My Deck',
  description: 'Mine',
  userId: 'my-user-123',
  pilotRank: 5,
  totalBuildPoints: 400,
  isLegal: true,
  likes: 0,
  deckCards: [],
  _count: { deckCards: 0 },
};

describe('DeckListing - Delete Button', () => {
  const mockRouter = { push: jest.fn(), query: { id: 'deck-xyz' }, isReady: true };

  beforeEach(() => {
    jest.clearAllMocks();
    useRouter.mockReturnValue(mockRouter);
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({}) });
    global.confirm = jest.fn(() => true);
  });

  it('shows Delete Deck button for the owner', async () => {
    useSession.mockReturnValue({ data: { user: { id: 'my-user-123' } }, status: 'authenticated' });
    await renderDeckListing(ownDeck);
    expect(screen.getByRole('button', { name: /Delete Deck/i })).toBeInTheDocument();
  });

  it('does not show Delete Deck button for non-owners', async () => {
    useSession.mockReturnValue({ data: { user: { id: 'other-user' } }, status: 'authenticated' });
    await renderDeckListing(ownDeck);
    expect(screen.queryByRole('button', { name: /Delete Deck/i })).not.toBeInTheDocument();
  });

  it('does not show Delete Deck button when unauthenticated', async () => {
    useSession.mockReturnValue({ data: null, status: 'unauthenticated' });
    await renderDeckListing(ownDeck);
    expect(screen.queryByRole('button', { name: /Delete Deck/i })).not.toBeInTheDocument();
  });

  it('calls DELETE /api/decks/[id] and redirects on confirm', async () => {
    useSession.mockReturnValue({ data: { user: { id: 'my-user-123' } }, status: 'authenticated' });
    await renderDeckListing(ownDeck);
    const deleteButton = screen.getByRole('button', { name: /Delete Deck/i });
    await act(async () => {
      fireEvent.click(deleteButton);
      await flushPromises();
    });
    expect(global.confirm).toHaveBeenCalled();
    expect(global.fetch).toHaveBeenCalledWith('/api/decks/deck-xyz', { method: 'DELETE' });
    expect(mockRouter.push).toHaveBeenCalledWith('/decks');
  });

  it('does not call DELETE when confirmation is cancelled', async () => {
    global.confirm = jest.fn(() => false);
    useSession.mockReturnValue({ data: { user: { id: 'my-user-123' } }, status: 'authenticated' });
    await renderDeckListing(ownDeck);
    fireEvent.click(screen.getByRole('button', { name: /Delete Deck/i }));
    const deleteCalls = global.fetch.mock.calls.filter(
      ([url, opts]) => url === '/api/decks/deck-xyz' && opts?.method === 'DELETE'
    );
    expect(deleteCalls).toHaveLength(0);
  });
});

describe('DeckListing - Clone Button', () => {
  const mockRouter = {
    push: jest.fn(),
    query: { id: 'deck-abc' },
    isReady: true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useRouter.mockReturnValue(mockRouter);
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockDeck),
    });
  });

  it('shows Clone button for authenticated non-owner', async () => {
    useSession.mockReturnValue({
      data: { user: { id: 'my-user-123' } },
      status: 'authenticated',
    });
    await renderDeckListing(mockDeck);
    const btn = screen.getByRole('button', { name: /Clone Deck/i });
    expect(btn).toBeInTheDocument();
    btn.click();
    expect(mockRouter.push).toHaveBeenCalledWith('/deck-builder?cloneFrom=deck-abc');
  });

  it('does not show Clone button for the deck owner', async () => {
    useSession.mockReturnValue({
      data: { user: { id: 'other-user-456' } },
      status: 'authenticated',
    });
    await renderDeckListing(mockDeck);
    expect(screen.queryByRole('button', { name: /Clone Deck/i })).not.toBeInTheDocument();
  });

  it('does not show Clone button when unauthenticated', async () => {
    useSession.mockReturnValue({ data: null, status: 'unauthenticated' });
    await renderDeckListing(mockDeck);
    expect(screen.queryByRole('button', { name: /Clone Deck/i })).not.toBeInTheDocument();
  });
});

describe('DeckListing - Duplicate Deck Button', () => {
  const mockRouter = {
    push: jest.fn(),
    query: { id: 'deck-xyz' },
    isReady: true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useRouter.mockReturnValue(mockRouter);
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(ownDeck),
    });
  });

  it('shows Duplicate Deck button for the owner', async () => {
    useSession.mockReturnValue({ data: { user: { id: 'my-user-123' } }, status: 'authenticated' });
    await renderDeckListing(ownDeck);
    expect(screen.getByRole('button', { name: /Duplicate Deck/i })).toBeInTheDocument();
  });

  it('navigates to deck-builder with cloneFrom when owner clicks Duplicate Deck', async () => {
    useSession.mockReturnValue({ data: { user: { id: 'my-user-123' } }, status: 'authenticated' });
    await renderDeckListing(ownDeck);
    screen.getByRole('button', { name: /Duplicate Deck/i }).click();
    expect(mockRouter.push).toHaveBeenCalledWith('/deck-builder?cloneFrom=deck-xyz');
  });

  it('does not show Duplicate Deck button for non-owners', async () => {
    useSession.mockReturnValue({ data: { user: { id: 'some-other-user' } }, status: 'authenticated' });
    await renderDeckListing(ownDeck);
    expect(screen.queryByRole('button', { name: /Duplicate Deck/i })).not.toBeInTheDocument();
  });

  it('does not show Duplicate Deck button when unauthenticated', async () => {
    useSession.mockReturnValue({ data: null, status: 'unauthenticated' });
    await renderDeckListing(ownDeck);
    expect(screen.queryByRole('button', { name: /Duplicate Deck/i })).not.toBeInTheDocument();
  });
});

describe('DeckListing - Card Count Display', () => {
  const mockRouter = { push: jest.fn(), query: { id: 'deck-xyz' }, isReady: true };

  beforeEach(() => {
    jest.clearAllMocks();
    useRouter.mockReturnValue(mockRouter);
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(ownDeck),
    });
    useSession.mockReturnValue({ data: { user: { id: 'my-user-123' } }, status: 'authenticated' });
  });

  it('shows the number of non-extra deckCards', async () => {
    const deck = {
      ...ownDeck,
      deckCards: [
        { cardType: 'weapon', weapon: { id: 1, cardNumber: 'W1', cardName: 'Beam Rifle' }, quantity: 2 },
        { cardType: 'attack', attack: { id: 2, cardNumber: 'A1', cardName: 'Strike' }, quantity: 1 },
      ],
    };
    // The mount effect re-fetches and would otherwise overwrite this custom
    // deck with beforeEach's generic ownDeck response once flushed.
    global.fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve(deck) });
    await renderDeckListing(deck);
    expect(screen.getByText(/2 cards/)).toBeInTheDocument();
  });

  it('excludes extra-type deckCards from the displayed card count', async () => {
    const deck = {
      ...ownDeck,
      deckCards: [
        { cardType: 'weapon', weapon: { id: 1, cardNumber: 'W1', cardName: 'Beam Rifle' }, quantity: 1 },
        { cardType: 'extra', extra: { id: 38, cardNumber: 'X1', cardName: 'Durability Tracker' }, quantity: 1 },
        { cardType: 'extra', extra: { id: 39, cardNumber: 'X2', cardName: 'Duplicate' }, quantity: 2 },
      ],
    };
    global.fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve(deck) });
    await renderDeckListing(deck);
    // 1 weapon — the 2 extra entries must NOT be counted
    expect(screen.getByText(/1 cards?/)).toBeInTheDocument();
  });
});

describe('DeckListing - Meta Row', () => {
  const mockRouter = { push: jest.fn(), query: { id: 'deck-xyz' }, isReady: true };

  beforeEach(() => {
    jest.clearAllMocks();
    useRouter.mockReturnValue(mockRouter);
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(ownDeck),
    });
    useSession.mockReturnValue({ data: null, status: 'unauthenticated' });
  });

  it('shows Pilot Rank, BP, and validity in a single centered row', async () => {
    const deck = { ...ownDeck, pilotRank: 5, totalBuildPoints: 400, isLegal: true, deckCards: [] };
    global.fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve(deck) });
    await renderDeckListing(deck);
    // All three pieces should be in the document
    expect(screen.getByText(/Pilot Rank 5/)).toBeInTheDocument();
    expect(screen.getByText(/400\/750 BP/)).toBeInTheDocument();
    expect(screen.getByText(/✓ Legal/)).toBeInTheDocument();
  });

  it('shows ✗ Invalid when deck is not legal', async () => {
    const deck = { ...ownDeck, isLegal: false, deckCards: [] };
    global.fetch.mockResolvedValue({ ok: true, json: () => Promise.resolve(deck) });
    await renderDeckListing(deck);
    expect(screen.getByText(/✗ Invalid/)).toBeInTheDocument();
  });
});
