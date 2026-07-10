/**
 * @jest-environment jsdom
 */

import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { SkillRankTracker } from '../components/ui/SkillRankTracker';
import DeckBuilderPage from '../pages/deck-builder';

var mockShowTooltip = jest.fn();
var mockHideTooltip = jest.fn();
jest.mock('../components/ui/CardTooltip', () => ({
  CardTooltipProvider: ({ children }) => children,
  useCardTooltip: () => ({ showTooltip: mockShowTooltip, hideTooltip: mockHideTooltip }),
}));

jest.mock('next/router', () => ({ useRouter: jest.fn() }));
jest.mock('next-auth/react', () => ({ useSession: jest.fn() }));

global.window.bus = { publish: jest.fn() };

// Shared mock setup helpers
const mockRouter = { push: jest.fn(), query: {}, isReady: true };
const mockSession = { user: { id: 'user-1', name: 'Test User', email: 'test@example.com' } };

// The mocked fetch chains (fetch().then(r => r.json()).then(setState).finally(...))
// are several microtask hops deep — a single `act(async () => {...})` tick doesn't
// always drain all of them before the surrounding await returns. Yielding to a
// macrotask guarantees every pending microtask (all of those .then/.finally hops)
// has run first, since Node drains the microtask queue before any macrotask.
const flushPromises = () => new Promise(resolve => setTimeout(resolve, 0));

// DeckBuilderPage kicks off several data-fetching effects on mount (card catalog,
// extras catalog, deck load, …). Wrapping the initial render in an async act()
// flushes those mocked-fetch promise chains before the test body continues, so
// their resulting state updates land inside act() instead of firing later,
// unwrapped, during whichever test happens to be running next.
async function renderDeckBuilderPage() {
  let utils;
  await act(async () => {
    utils = render(<DeckBuilderPage />);
    await flushPromises();
  });
  return utils;
}

// Changing the card-type dropdown updates `selectedCardType`, which re-triggers
// the [selectedCardType] "load available cards" effect in pages/deck-builder.tsx
// (setIsLoading/setAvailableCards after an async fetch). Same act-flushing need
// as renderDeckBuilderPage, just triggered by an interaction instead of mount.
async function changeCardType(select, value) {
  await act(async () => {
    fireEvent.change(select, { target: { value } });
    await flushPromises();
  });
}

// Clicking a card name in the deck list also sets selectedCardType (to filter
// the browser to that card's type), triggering the same effect as changeCardType.
async function clickAndFlush(element) {
  await act(async () => {
    fireEvent.click(element);
    await flushPromises();
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockShowTooltip.mockReset();
  mockHideTooltip.mockReset();
  useRouter.mockReturnValue(mockRouter);
  useSession.mockReturnValue({ data: mockSession, status: 'authenticated' });
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve({ cards: [] }),
  });
  jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {});
  jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {});
});

// A card-type change late in one test can still have its fetch chain in flight
// when the test ends; RTL's own cleanup unmounts the tree, but that doesn't
// cancel the in-flight promise. Flushing inside act() here — after RTL cleanup,
// before the next test's render — lets any straggler resolve under act(), no
// matter which earlier test started it.
afterEach(async () => {
  await act(async () => {
    await flushPromises();
  });
});

// ────────────────────────────────────────────────────────
// Task 1: S rank message
// ────────────────────────────────────────────────────────

describe('SkillRankTracker — S rank overflow', () => {
  // usedRanks.S = 3, availableRanks.S = 1 → coveredByHigher = 2
  const overProps = {
    pilotLevel: 2,
    usedRanks:      { S: 3, A: 0, B: 0, C: 0, D: 0 },
    availableRanks: { S: 1, A: 3, B: 5, C: 7, D: 6 },
    remainingRanks: { S: -2, A: 3, B: 5, C: 7, D: 6 },
    isValid: false,
  };

  it('shows "over limit" badge when S rank is over capacity', () => {
    render(<SkillRankTracker {...overProps} />);
    expect(screen.getByText(/over limit/)).toBeInTheDocument();
  });

  it('does NOT show "using higher rank" for S rank overflow', () => {
    render(<SkillRankTracker {...overProps} />);
    expect(screen.queryByText(/using higher rank/)).not.toBeInTheDocument();
  });

  it('shows "exceed S rank capacity" status text for S rank overflow', () => {
    render(<SkillRankTracker {...overProps} />);
    expect(screen.getByText(/exceed S rank capacity/)).toBeInTheDocument();
  });

  it('still shows "using higher rank" for non-S rank overflow', () => {
    // A rank overflow: demand=5, available=3 → coveredByHigher=2
    render(
      <SkillRankTracker
        pilotLevel={2}
        usedRanks={{ S: 0, A: 5, B: 0, C: 0, D: 0 }}
        availableRanks={{ S: 1, A: 3, B: 5, C: 7, D: 6 }}
        remainingRanks={{ S: 1, A: -2, B: 5, C: 7, D: 6 }}
        isValid={false}
      />
    );
    expect(screen.getByText(/using higher rank/)).toBeInTheDocument();
  });
});

// ────────────────────────────────────────────────────────
// Task 2: localStorage draft persistence
// ────────────────────────────────────────────────────────

describe('localStorage draft', () => {
  const draft = {
    deckCards: [],
    pilotRank: 7,
    selectedTerrainId: null,
    deckTitle: 'My Saved Draft',
    deckDescription: 'Draft description',
  };

  it('restores draft on new-deck mount when no deckId or cloneFrom', async () => {
    mockRouter.query = {};
    Storage.prototype.getItem.mockReturnValue(JSON.stringify(draft));

    await renderDeckBuilderPage();

    await waitFor(() => {
      expect(screen.getByDisplayValue('My Saved Draft')).toBeInTheDocument();
    });
  });

  it('ignores draft in edit mode (deckId present)', async () => {
    mockRouter.query = { deckId: 'deck-999' };
    Storage.prototype.getItem.mockReturnValue(JSON.stringify(draft));

    global.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        id: 'deck-999',
        title: 'Real Deck',
        description: '',
        pilotRank: 1,
        deckCards: [],
      }),
    });

    await renderDeckBuilderPage();

    await waitFor(() => {
      expect(screen.getByDisplayValue('Real Deck')).toBeInTheDocument();
    });
    expect(screen.queryByDisplayValue('My Saved Draft')).not.toBeInTheDocument();
  });

  it('ignores draft in clone mode (cloneFrom present)', async () => {
    mockRouter.query = { cloneFrom: 'deck-abc' };
    Storage.prototype.getItem.mockReturnValue(JSON.stringify(draft));

    global.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        id: 'deck-abc',
        title: 'Source Deck',
        description: '',
        pilotRank: 1,
        deckCards: [],
      }),
    });

    await renderDeckBuilderPage();

    await waitFor(() => {
      expect(screen.getByDisplayValue('Copy of Source Deck')).toBeInTheDocument();
    });
    expect(screen.queryByDisplayValue('My Saved Draft')).not.toBeInTheDocument();
  });

  it('writes draft to localStorage when deck state changes in new-deck mode', async () => {
    mockRouter.query = {};

    await renderDeckBuilderPage();

    await waitFor(() => {
      expect(Storage.prototype.setItem).toHaveBeenCalledWith(
        'bna_deck_draft',
        expect.any(String)
      );
    });
  });

  it('clears draft from localStorage on successful save', async () => {
    mockRouter.query = {};
    global.fetch
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ cards: [] }) })  // cards load
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ id: 'new-deck-1' }) }); // save

    await renderDeckBuilderPage();

    // Click Save Deck button
    const saveButton = await screen.findByRole('button', { name: /save deck/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(Storage.prototype.removeItem).toHaveBeenCalledWith('bna_deck_draft');
    });
  });
});

// ────────────────────────────────────────────────────────
// Task 3: Filter alignment + type-specific filters
// ────────────────────────────────────────────────────────

describe('Card type filter', () => {
  beforeEach(() => {
    mockRouter.query = {};
  });

  it('lists card types in order: All, Weapons, Attacks, Sub-Systems, Skills, Extras', async () => {
    await renderDeckBuilderPage();
    const cardTypeSelect = screen.getByDisplayValue('All Card Types');
    const options = Array.from(cardTypeSelect.querySelectorAll('option'));
    expect(options.map(o => o.textContent)).toEqual([
      'All Card Types',
      'Weapons',
      'Attacks',
      'Sub-Systems',
      'Skills',
      'Extras',
    ]);
  });

  it('shows Weapon Type filter when Weapons is selected', async () => {
    await renderDeckBuilderPage();
    const cardTypeSelect = screen.getByDisplayValue('All Card Types');
    await changeCardType(cardTypeSelect, 'weapon');
    expect(screen.getByDisplayValue('All Attributes')).toBeInTheDocument();
  });

  it('shows Attack Type filter when Attacks is selected', async () => {
    await renderDeckBuilderPage();
    const cardTypeSelect = screen.getByDisplayValue('All Card Types');
    await changeCardType(cardTypeSelect, 'attack');
    expect(screen.getByDisplayValue('All Attack Types')).toBeInTheDocument();
  });

  it('shows Sub-System Type filter when Sub-Systems is selected', async () => {
    await renderDeckBuilderPage();
    const cardTypeSelect = screen.getByDisplayValue('All Card Types');
    await changeCardType(cardTypeSelect, 'sub_system');
    expect(screen.getByDisplayValue('All Sub-System Types')).toBeInTheDocument();
  });

  it('shows Rank filter when Skills is selected', async () => {
    await renderDeckBuilderPage();
    const cardTypeSelect = screen.getByDisplayValue('All Card Types');
    await changeCardType(cardTypeSelect, 'skill');
    expect(screen.getByDisplayValue('All Ranks')).toBeInTheDocument();
  });

  it('hides tag filter when All Card Types is selected', async () => {
    await renderDeckBuilderPage();
    const cardTypeSelect = screen.getByDisplayValue('All Card Types');
    await changeCardType(cardTypeSelect, 'weapon');
    expect(screen.getByDisplayValue('All Attributes')).toBeInTheDocument();
    await changeCardType(cardTypeSelect, 'all');
    expect(screen.queryByDisplayValue('All Attributes')).not.toBeInTheDocument();
  });

  it('resets tag selection when card type changes', async () => {
    await renderDeckBuilderPage();
    const cardTypeSelect = screen.getByDisplayValue('All Card Types');
    await changeCardType(cardTypeSelect, 'attack');
    const tagSelect = screen.getByDisplayValue('All Attack Types');
    fireEvent.change(tagSelect, { target: { value: 'Special Attack' } });
    expect(screen.getByDisplayValue('Special Attack')).toBeInTheDocument();
    await changeCardType(cardTypeSelect, 'weapon');
    expect(screen.queryByDisplayValue('Special Attack')).not.toBeInTheDocument();
    expect(screen.getByDisplayValue('All Attributes')).toBeInTheDocument();
  });
});

// ────────────────────────────────────────────────────────
// Task 4: Rank/cost badge + clickable card names
// ────────────────────────────────────────────────────────

describe('Deck list card display', () => {
  const mockDeckWithCards = {
    id: 'deck-x',
    title: 'Display Test Deck',
    description: '',
    pilotRank: 3,
    coverImage: null,
    deckCards: [
      {
        id: 1,
        cardType: 'weapon',
        quantity: 1,
        weapon: { id: 1, cardNumber: 'A001', cardName: 'Beam Rifle', buildPoint: 50 },
        attack: null, subSystem: null, skill: null, terrain: null,
      },
      {
        id: 2,
        cardType: 'skill',
        quantity: 1,
        skill: { id: 2, cardNumber: 'S001', cardName: 'Ace Pilot', cost: 10, rank: 'A' },
        weapon: null, attack: null, subSystem: null, terrain: null,
      },
    ],
  };

  beforeEach(() => {
    mockRouter.query = { deckId: 'deck-x' };
    global.fetch.mockImplementation((url) => {
      if (url.includes('/api/decks/cards')) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve(mockDeckWithCards) });
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ cards: [] }) });
    });
  });

  it('shows BP cost badge for weapon cards', async () => {
    await renderDeckBuilderPage();
    await waitFor(() => expect(screen.getByText('Beam Rifle')).toBeInTheDocument());
    expect(screen.getByText('50 BP')).toBeInTheDocument();
  });

  it('shows rank badge for skill cards with a rank', async () => {
    await renderDeckBuilderPage();
    await waitFor(() => expect(screen.getByText('Ace Pilot')).toBeInTheDocument());
    // The rank badge shows just the letter; use getAllByText since 'A' may appear elsewhere
    const badges = screen.getAllByText('A');
    expect(badges.length).toBeGreaterThan(0);
  });

  it('clicking a card name sets the search query to that card name', async () => {
    await renderDeckBuilderPage();
    await waitFor(() => expect(screen.getByText('Beam Rifle')).toBeInTheDocument());

    // Click "Beam Rifle" in the deck list
    // getAllByText in case it appears in browser too — click the one in the deck list
    const names = screen.getAllByText('Beam Rifle');
    await clickAndFlush(names[names.length - 1]); // deck list entry is rendered after the browser

    const searchInput = screen.getByPlaceholderText('Search by name or number…');
    expect(searchInput.value).toBe('Beam Rifle');
  });

  it('clicking a card name sets the card type filter to match that card type', async () => {
    await renderDeckBuilderPage();
    await waitFor(() => expect(screen.getByText('Beam Rifle')).toBeInTheDocument());

    const names = screen.getAllByText('Beam Rifle');
    await clickAndFlush(names[names.length - 1]);

    const cardTypeSelect = screen.getByDisplayValue('Weapons');
    expect(cardTypeSelect).toBeInTheDocument();
  });
});

// ────────────────────────────────────────────────────────
// Task 5: Support Unit Loadout tab visibility
// ────────────────────────────────────────────────────────

describe('Loadout tab visibility', () => {
  it('does not show Loadout tab when no support unit is in the deck', async () => {
    mockRouter.query = {};
    await renderDeckBuilderPage();
    expect(screen.queryByRole('button', { name: /subunit/i })).not.toBeInTheDocument();
  });

  it('shows Loadout tab when a support unit sub-system is in the deck', async () => {
    mockRouter.query = { deckId: 'deck-with-su' };
    global.fetch.mockImplementation((url) => {
      if (url.includes('/api/decks/cards')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            id: 'deck-with-su',
            title: 'Test Deck',
            description: '',
            pilotRank: 1,
            coverImage: null,
            supportUnitSlots: [],
            deckCards: [
              {
                id: 1,
                cardType: 'sub_system',
                quantity: 1,
                subSystem: {
                  id: 10,
                  cardNumber: 'B137',
                  cardName: 'Mount Support',
                  type: 'Support Unit',
                  cost: 85,
                },
                weapon: null,
                attack: null,
                skill: null,
                terrain: null,
              },
            ],
          }),
        });
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ cards: [] }) });
    });

    await renderDeckBuilderPage();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /subunit/i })).toBeInTheDocument();
    });
  });
});

// ────────────────────────────────────────────────────────
// Task 3: Deck-builder tooltip wiring
// ────────────────────────────────────────────────────────

describe('Card name hover tooltip in deck list', () => {
  const deckWithWeapon = {
    id: 'deck-123',
    title: 'Test Deck',
    description: '',
    pilotRank: 1,
    deckCards: [{
      id: 1,
      cardType: 'weapon',
      cardId: 1,
      cardNumber: 'W001',
      quantity: 1,
      weapon: { id: 1, cardNumber: 'W001', cardName: 'Beam Rifle', buildPoint: 80, attribute: 'Energy' },
    }],
    supportUnitSlots: [],
  };

  beforeEach(() => {
    useRouter.mockReturnValue({ ...mockRouter, query: { deckId: 'deck-123' }, isReady: true });
    global.fetch.mockImplementation((url) => {
      if (url.includes('/api/decks/cards')) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve(deckWithWeapon) });
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ cards: [] }) });
    });
  });

  it('calls showTooltip with card data when hovering card name in deck list', async () => {
    await renderDeckBuilderPage();
    await waitFor(() => expect(screen.getByText('Beam Rifle')).toBeInTheDocument());
    fireEvent.mouseEnter(screen.getByText('Beam Rifle'));
    expect(mockShowTooltip).toHaveBeenCalledWith({
      cardNumber: 'W001',
      cardType: 'weapon',
      cardName: 'Beam Rifle',
    });
  });

  it('calls hideTooltip when mousing out of card name', async () => {
    await renderDeckBuilderPage();
    await waitFor(() => expect(screen.getByText('Beam Rifle')).toBeInTheDocument());
    fireEvent.mouseLeave(screen.getByText('Beam Rifle'));
    expect(mockHideTooltip).toHaveBeenCalled();
  });
});

// ────────────────────────────────────────────────────────
// Card browser — API result rendering
// ────────────────────────────────────────────────────────

describe('Card browser — card rendering', () => {
  beforeEach(() => {
    mockRouter.query = {};
  });

  it('shows "No cards found" when /api/cards returns empty results', async () => {
    // Default fetch mock already returns { cards: [] } — verify the empty state renders
    await renderDeckBuilderPage();

    await waitFor(() => {
      expect(screen.getByText('No cards found')).toBeInTheDocument();
    });
  });

  it('does NOT show "No cards found" when API returns cards (nested format)', async () => {
    global.fetch.mockImplementation((url) => {
      if (url === '/api/cards') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            cards: [
              { cardType: 'weapon', card: { id: 1, cardNumber: 'A001', cardName: 'Beam Rifle', buildPoint: 50, attribute: 'Beam', damage: 4, durability: 3 } },
            ],
          }),
        });
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ cards: [] }) });
    });

    await renderDeckBuilderPage();

    await waitFor(() => {
      // Once cards load the "No cards found" message disappears
      expect(screen.queryByText('No cards found')).not.toBeInTheDocument();
    });
  });

  it('does NOT show "No cards found" when API returns flat objects (defensive wrapping)', async () => {
    // Flat objects (no .card property) are wrapped into {cardType, card} so they pass filteredCards
    global.fetch.mockImplementation((url) => {
      if (url === '/api/cards') {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            cards: [
              { id: 1, cardNumber: 'A001', cardName: 'Beam Rifle', buildPoint: 50, attribute: 'Beam', damage: 4, durability: 3, cardType: 'weapon' },
            ],
          }),
        });
      }
      return Promise.resolve({ ok: true, json: () => Promise.resolve({ cards: [] }) });
    });

    await renderDeckBuilderPage();

    await waitFor(() => {
      expect(screen.queryByText('No cards found')).not.toBeInTheDocument();
    });
  });

  it('tab order is Deck Info → Terrain → Build → Compound/Variable → Extras', async () => {
    await renderDeckBuilderPage();
    const tabs = screen.getAllByRole('button').filter(b =>
      ['Deck Info', 'Terrain', 'Build', 'Compound/Variable', 'Extras'].includes(b.textContent)
    );
    const labels = tabs.map(t => t.textContent);
    expect(labels).toEqual(['Deck Info', 'Terrain', 'Build', 'Compound/Variable', 'Extras']);
  });
});

// ────────────────────────────────────────────────────────
// Extras tab in the current deck panel
// ────────────────────────────────────────────────────────

describe('Extras tab in deck panel', () => {
  beforeEach(() => {
    mockRouter.query = {};
  });

  it('shows an Extras view tab button in the current deck panel', async () => {
    await renderDeckBuilderPage();
    // The deck panel has view buttons: All, Pilot, Weapons, Sub-Systems, Extras
    // Match on "Extras (" specifically — the page-level "Extras" tab (TabBar) has
    // no count suffix, so this disambiguates from BuildTab's own sidebar button.
    const extrasBtn = screen.getAllByRole('button').find(b => /^Extras \(/.test(b.textContent));
    expect(extrasBtn).toBeDefined();
  });

  it('clicking Extras tab shows the empty extras message', async () => {
    await renderDeckBuilderPage();
    const extrasBtn = screen.getAllByRole('button').find(b => /^Extras \(/.test(b.textContent));
    fireEvent.click(extrasBtn);
    // With no deck content and empty allExtras, the empty state renders
    await waitFor(() => {
      expect(
        screen.getByText(/No extras for this deck yet|Loading extras/i)
      ).toBeInTheDocument();
    });
  });

  it('selecting Extras from the card type dropdown does not crash', async () => {
    await renderDeckBuilderPage();
    const cardTypeSelect = screen.getByDisplayValue('All Card Types');
    await expect(changeCardType(cardTypeSelect, 'extra')).resolves.not.toThrow();
  });
});

// ────────────────────────────────────────────────────────
// Dedicated page-level Extras tab (ExtrasTab component)
// ────────────────────────────────────────────────────────

describe('Extras page tab', () => {
  beforeEach(() => {
    mockRouter.query = {};
  });

  it('switches to the dedicated Extras tab and shows its browse/current panels', async () => {
    await renderDeckBuilderPage();
    const tabBtn = screen.getAllByRole('button').find(b => b.textContent === 'Extras');
    expect(tabBtn).toBeDefined();
    fireEvent.click(tabBtn);

    expect(await screen.findByText('Extras in Deck')).toBeInTheDocument();
    expect(screen.getByText('Add Extras')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('No extras for this deck yet.')).toBeInTheDocument();
    });
  });
});
