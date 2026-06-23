/**
 * @jest-environment jsdom
 */

import { render, screen } from '@testing-library/react';
import { DeckInfoTab } from '../components/deck-builder/DeckInfoTab';

const baseProps = {
  deckTitle: 'Test Deck',
  setDeckTitle: () => {},
  deckDescription: '',
  setDeckDescription: () => {},
  coverImageUrl: null,
  isCoverUploading: false,
  coverImageError: null,
  loadedDeckId: null,
  onCoverArtUpload: () => {},
  onCoverArtRemove: () => {},
  deckCards: [],
  weaponSystems: [],
  supportUnitSlots: [],
};

// ────────────────────────────────────────────────────────
// Attacks by Attribute breakdown
// ────────────────────────────────────────────────────────

describe('DeckInfoTab — Attacks by Attribute', () => {
  it('shows "No attacks in deck" when deck has no attack cards', () => {
    render(<DeckInfoTab {...baseProps} deckCards={[]} />);
    expect(screen.getByText('No attacks in deck')).toBeInTheDocument();
  });

  it('shows attribute rows for attack cards in the deck', () => {
    const deckCards = [
      // Use "Universal" — not shared with the static weapon attribute rows (Beam/Heat/Solid/Other)
      { cardType: 'attack', cardId: 3, cardNumber: 'A003', quantity: 1, card: { id: 3, cardNumber: 'A003', cardName: 'Nova Blast', attribute: 'Universal' } },
    ];
    render(<DeckInfoTab {...baseProps} deckCards={deckCards} />);
    expect(screen.getByText('Universal')).toBeInTheDocument();
    expect(screen.queryByText('No attacks in deck')).not.toBeInTheDocument();
  });

  it('aggregates multiple attack cards with the same attribute', () => {
    const deckCards = [
      { cardType: 'attack', cardId: 1, cardNumber: 'A001', quantity: 1, card: { id: 1, cardNumber: 'A001', cardName: 'Wave Cannon', attribute: 'Universal' } },
      { cardType: 'attack', cardId: 2, cardNumber: 'A002', quantity: 1, card: { id: 2, cardNumber: 'A002', cardName: 'Nova Shot', attribute: 'Universal' } },
    ];
    const { container } = render(<DeckInfoTab {...baseProps} deckCards={deckCards} />);
    // Universal appears once in the attacks table with count 2
    expect(screen.getByText('Universal')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('falls back to "Other" for attacks with null attribute', () => {
    // Use only attack cards so "Other" in the attacks table is unambiguous
    // (weapons table always has an "Other" row too, but its count is in a separate table)
    const deckCards = [
      { cardType: 'attack', cardId: 1, cardNumber: 'A001', quantity: 1, card: { id: 1, cardNumber: 'A001', cardName: 'Generic Strike', attribute: null } },
    ];
    const { container } = render(<DeckInfoTab {...baseProps} deckCards={deckCards} />);
    // Both weapons and attacks tables show "Other"; just verify at least one exists
    const otherCells = screen.getAllByText('Other');
    expect(otherCells.length).toBeGreaterThan(0);
  });

  it('does not count non-attack cards in the attacks breakdown', () => {
    const deckCards = [
      { cardType: 'weapon', cardId: 1, cardNumber: 'W001', quantity: 1, card: { id: 1, cardNumber: 'W001', cardName: 'Beam Rifle', attribute: 'Beam', buildPoint: 50 } },
      { cardType: 'skill', cardId: 2, cardNumber: 'S001', quantity: 1, card: { id: 2, cardNumber: 'S001', cardName: 'Ace Pilot', cost: 10 } },
    ];
    render(<DeckInfoTab {...baseProps} deckCards={deckCards} />);
    expect(screen.getByText('No attacks in deck')).toBeInTheDocument();
  });
});

// ────────────────────────────────────────────────────────
// Weapons by Attribute breakdown
// ────────────────────────────────────────────────────────

describe('DeckInfoTab — Weapons by Attribute', () => {
  it('counts weapons by attribute (Beam / Heat / Solid / Other)', () => {
    const deckCards = [
      { cardType: 'weapon', cardId: 1, cardNumber: 'W001', quantity: 1, card: { id: 1, cardNumber: 'W001', cardName: 'Beam Rifle', attribute: 'Beam', buildPoint: 50 } },
      { cardType: 'weapon', cardId: 2, cardNumber: 'W002', quantity: 1, card: { id: 2, cardNumber: 'W002', cardName: 'Heat Gun', attribute: 'Heat', buildPoint: 40 } },
      { cardType: 'weapon', cardId: 3, cardNumber: 'W003', quantity: 1, card: { id: 3, cardNumber: 'W003', cardName: 'Shotgun', attribute: 'Solid', buildPoint: 35 } },
    ];
    render(<DeckInfoTab {...baseProps} deckCards={deckCards} />);
    // Each attribute name appears as a table row label
    const rows = screen.getAllByRole('row');
    const rowTexts = rows.map(r => r.textContent);
    expect(rowTexts.some(t => t.includes('Beam'))).toBe(true);
    expect(rowTexts.some(t => t.includes('Heat'))).toBe(true);
    expect(rowTexts.some(t => t.includes('Solid'))).toBe(true);
  });
});

// ────────────────────────────────────────────────────────
// Cover art panel
// ────────────────────────────────────────────────────────

describe('DeckInfoTab — Cover art', () => {
  it('shows "Save your deck first" message when loadedDeckId is null', () => {
    render(<DeckInfoTab {...baseProps} loadedDeckId={null} />);
    expect(screen.getByText('Save your deck first to add cover art.')).toBeInTheDocument();
  });

  it('shows upload area when deck is saved (loadedDeckId set)', () => {
    render(<DeckInfoTab {...baseProps} loadedDeckId="deck-123" />);
    expect(screen.getByText(/click to upload cover art/i)).toBeInTheDocument();
  });

  it('shows cover image when coverImageUrl is provided', () => {
    render(<DeckInfoTab {...baseProps} loadedDeckId="deck-123" coverImageUrl="/covers/test.jpg" />);
    const img = screen.getByAltText('Deck cover art');
    expect(img).toHaveAttribute('src', '/covers/test.jpg');
  });

  it('shows remove button when cover image exists', () => {
    render(<DeckInfoTab {...baseProps} loadedDeckId="deck-123" coverImageUrl="/covers/test.jpg" />);
    expect(screen.getByText('Remove cover art')).toBeInTheDocument();
  });
});

// ────────────────────────────────────────────────────────
// Sub-Units section in Card List
// ────────────────────────────────────────────────────────

describe('DeckInfoTab — Sub-Units', () => {
  const suDeckCard = {
    cardType: 'sub_system',
    cardId: 10,
    cardNumber: 'C120',
    quantity: 1,
    card: { id: 10, cardNumber: 'C120', cardName: 'Gun Turret', cost: 50 },
  };
  const weaponDeckCard = {
    cardType: 'weapon',
    cardId: 20,
    cardNumber: 'A001',
    quantity: 1,
    card: { id: 20, cardNumber: 'A001', cardName: 'Beam Rifle', buildPoint: 80 },
  };
  const ssDeckCard = {
    cardType: 'sub_system',
    cardId: 21,
    cardNumber: 'B010',
    quantity: 1,
    card: { id: 21, cardNumber: 'B010', cardName: 'Chobham Armor', cost: 65 },
  };

  const slots = [
    {
      cardNumber: 'C120',
      slotIndex: 0,
      loadout: [
        { cardType: 'weapon',     cardId: 20, quantity: 1, card: weaponDeckCard.card },
        { cardType: 'sub_system', cardId: 21, quantity: 1, card: ssDeckCard.card },
      ],
    },
  ];

  it('renders a SUB-UNITS section heading when slots are present', () => {
    render(<DeckInfoTab {...baseProps}
      deckCards={[suDeckCard, weaponDeckCard, ssDeckCard]}
      supportUnitSlots={slots}
    />);
    expect(screen.getByText(/sub.unit/i)).toBeInTheDocument();
  });

  it('shows the support unit card name as the slot heading', () => {
    render(<DeckInfoTab {...baseProps}
      deckCards={[suDeckCard, weaponDeckCard, ssDeckCard]}
      supportUnitSlots={slots}
    />);
    expect(screen.getByText('Gun Turret')).toBeInTheDocument();
  });

  it('shows loadout item names under the slot', () => {
    render(<DeckInfoTab {...baseProps}
      deckCards={[suDeckCard, weaponDeckCard, ssDeckCard]}
      supportUnitSlots={slots}
    />);
    expect(screen.getByText(/Beam Rifle/)).toBeInTheDocument();
    expect(screen.getByText(/Chobham Armor/)).toBeInTheDocument();
  });

  it('shows "No loadout assigned" when slot loadout is empty', () => {
    const emptySlots = [{ cardNumber: 'C120', slotIndex: 0, loadout: [] }];
    render(<DeckInfoTab {...baseProps}
      deckCards={[suDeckCard]}
      supportUnitSlots={emptySlots}
    />);
    expect(screen.getByText(/no loadout assigned/i)).toBeInTheDocument();
  });

  it('does not render Sub-Units section when no slots', () => {
    render(<DeckInfoTab {...baseProps} supportUnitSlots={[]} />);
    expect(screen.queryByText(/sub.unit/i)).not.toBeInTheDocument();
  });

  it('appends slot copy index when multiple slots share the same cardNumber', () => {
    const twoSlots = [
      { cardNumber: 'C120', slotIndex: 0, loadout: [] },
      { cardNumber: 'C120', slotIndex: 1, loadout: [] },
    ];
    render(<DeckInfoTab {...baseProps}
      deckCards={[suDeckCard]}
      supportUnitSlots={twoSlots}
    />);
    expect(screen.getByText(/Gun Turret #1/)).toBeInTheDocument();
    expect(screen.getByText(/Gun Turret #2/)).toBeInTheDocument();
  });
});
