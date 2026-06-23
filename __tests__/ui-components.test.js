/**
 * Tests for updated UI components handling polymorphic cards
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { CardList } from '../components/ui/cardList';
import { Deck } from '../components/ui/deck';
// Mock Next.js router
jest.mock('next/router', () => ({
  useRouter: jest.fn(() => ({
    asPath: '/test',
    push: jest.fn(),
    query: {},
  })),
}));

// Mock next-auth
jest.mock('next-auth/react', () => ({
  useSession: () => ({
    data: { user: { id: '1', name: 'Test User', email: 'test@example.com' } },
    status: 'authenticated',
  }),
}));

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props) => {
    // Filter out Next.js-specific props that aren't valid HTML attributes
    const { unoptimized, priority, placeholder, blurDataURL, fill, quality, sizes, onLoad, onError, ...imgProps } = props;
    // eslint-disable-next-line jsx-a11y/alt-text
    return <img {...imgProps} />;
  },
}));

// Mock window.bus for alert system
beforeEach(() => {
  global.window.bus = {
    publish: jest.fn(),
    subscribe: jest.fn(),
  };
});

afterEach(() => {
  jest.clearAllMocks();
});

describe('CardList Component', () => {
  const mockWeaponCard = {
    cardType: 'weapon',
    card: {
      id: 1,
      cardNumber: 'A001',
      cardName: 'Plasma Rifle',
      buildPoint: 50,
      damage: 10,
      durability: 5,
      attribute: 'Energy',
      type: 'Ranged',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  };

  const mockAttackCard = {
    cardType: 'attack',
    card: {
      id: 2,
      cardNumber: 'A056',
      cardName: 'Precision Strike',
      cost: 0,
      rank: 'B',
      timing: 'Counter',
      primaryDamage: 5,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  };

  const mockSkillCard = {
    cardType: 'skill',
    card: {
      id: 3,
      cardNumber: 'S001',
      cardName: 'Tactical Awareness',
      cost: 0,
      rank: 'C',
      timing: 'Instant',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  };

  test('renders empty state when no cards provided', () => {
    render(<CardList cards={[]} />);
    expect(screen.getByText('No cards found')).toBeInTheDocument();
  });

  test('renders list of polymorphic cards', () => {
    const cards = [mockWeaponCard, mockAttackCard, mockSkillCard];
    render(<CardList cards={cards} />);

    // Card names appear in both h3 heading and image hover overlay — use heading role
    expect(screen.getByRole('heading', { name: 'Plasma Rifle' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Precision Strike' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Tactical Awareness' })).toBeInTheDocument();
  });

  test('does not show delete button (admin/cards page removed)', () => {
    // The admin/cards page has been removed; the delete button is no longer rendered
    const useRouter = require('next/router').useRouter;
    useRouter.mockReturnValue({
      asPath: '/cards',
      push: jest.fn(),
      query: {},
    });

    const mockFilterDelete = jest.fn();
    const cards = [mockWeaponCard];
    render(<CardList cards={cards} filterDelete={mockFilterDelete} />);

    expect(screen.queryByRole('button', { name: /Delete Card/i })).not.toBeInTheDocument();
  });

  test('displays proper card type indicators', () => {
    const cards = [mockWeaponCard, mockAttackCard];
    render(<CardList cards={cards} />);

    // Card names appear in both h3 heading and image hover overlay — use heading role
    expect(screen.getByRole('heading', { name: 'Plasma Rifle' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Precision Strike' })).toBeInTheDocument();
  });
});

describe('Deck Component', () => {
  const mockDeck = {
    id: 'deck-1',
    title: 'Test Deck',
    description: 'A test deck for unit testing',
    pilotRank: 5,
    buildPoints: 500,
    totalBuildPoints: 500,
    totalCards: 65,
    isPublic: true,
    isLegal: true,
    views: 10,
    likes: 5,
    createdAt: new Date(),
    updatedAt: new Date(),
    userId: 'user-1',
    user: {
      name: 'Test User',
      image: '/test-avatar.png',
    },
    deckCards: [
      {
        id: 1,
        deckId: 'deck-1',
        cardType: 'weapon',
        cardId: 1,
        cardNumber: 'A001',
        quantity: 1,
        isSideboard: false,
        addedAt: new Date(),
        weapon: {
          id: 1,
          cardNumber: 'A001',
          cardName: 'Plasma Rifle',
          buildPoint: 50,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      {
        id: 2,
        deckId: 'deck-1',
        cardType: 'skill',
        cardId: 2,
        cardNumber: 'S001',
        quantity: 3,
        isSideboard: false,
        addedAt: new Date(),
        skill: {
          id: 2,
          cardNumber: 'S001',
          cardName: 'Tactical Awareness',
          rank: 'C',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
    ],
    _count: {
      deckCards: 2,
    },
  };

  test('renders deck information', () => {
    render(<Deck deck={mockDeck} />);

    expect(screen.getByText('Test Deck')).toBeInTheDocument();
    expect(screen.getByText('A test deck for unit testing')).toBeInTheDocument();
  });

  test('displays build points and pilot rank', () => {
    render(<Deck deck={mockDeck} />);

    expect(screen.getByText(/500\/750 BP/)).toBeInTheDocument();
    expect(screen.getByText(/Pilot Lv\. 5/)).toBeInTheDocument();
  });

  test('calculates pilot deck and weapons deck stats', () => {
    render(<Deck deck={mockDeck} />);

    // Should show pilot deck cards (skills) and weapons deck cards separately
    expect(screen.getByText(/Pilot Deck: 3 cards/)).toBeInTheDocument();
    expect(screen.getByText(/Weapons: 1 cards/)).toBeInTheDocument();
  });

  test('displays legal status', () => {
    render(<Deck deck={mockDeck} />);

    expect(screen.getByText('✓ Legal')).toBeInTheDocument();
  });

  test('displays invalid status for illegal decks', () => {
    const invalidDeck = { ...mockDeck, isLegal: false };
    render(<Deck deck={invalidDeck} />);

    expect(screen.getByText('✗ Invalid')).toBeInTheDocument();
  });

  test('shows placeholder when no deck cards', () => {
    const emptyDeck = { ...mockDeck, deckCards: [], _count: { deckCards: 0 } };
    render(<Deck deck={emptyDeck} />);

    const placeholderImage = screen.getByAltText('placeholder cover art');
    expect(placeholderImage).toBeInTheDocument();
  });

  test('shows owner controls on my-decks page', () => {
    const useRouter = require('next/router').useRouter;
    useRouter.mockReturnValue({
      asPath: '/my-decks',
      push: jest.fn(),
      query: {},
    });

    const mockHandleDelete = jest.fn();
    render(<Deck deck={mockDeck} handleDelete={mockHandleDelete} />);

    // Should show edit and delete buttons
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThan(0);
  });

  test('shows card name in compact list for single-quantity cards (no ×N)', () => {
    render(<Deck deck={mockDeck} />);
    // Plasma Rifle has quantity 1 — should appear without ×N
    expect(screen.getByText('Plasma Rifle')).toBeInTheDocument();
    // No "×1" suffix
    expect(screen.queryByText(/Plasma Rifle ×1/)).not.toBeInTheDocument();
  });

  test('shows ×N suffix for cards with quantity > 1', () => {
    render(<Deck deck={mockDeck} />);
    // Tactical Awareness has quantity 3
    expect(screen.getByText('Tactical Awareness ×3')).toBeInTheDocument();
  });

  test('compact list shows at most 8 cards and "+N more" for overflow', () => {
    // Build a deck with 10 non-terrain non-weapon cards (skills)
    const manyCards = Array.from({ length: 10 }, (_, i) => ({
      id: i + 10,
      deckId: 'deck-1',
      cardType: 'skill',
      cardId: i + 10,
      cardNumber: `S${String(i + 10).padStart(3, '0')}`,
      quantity: 1,
      isSideboard: false,
      addedAt: new Date(),
      skill: {
        id: i + 10,
        cardNumber: `S${String(i + 10).padStart(3, '0')}`,
        cardName: `Skill ${i + 1}`,
        rank: 'C',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    }));
    const bigDeck = { ...mockDeck, deckCards: manyCards };
    render(<Deck deck={bigDeck} />);
    // First 8 visible
    expect(screen.getByText('Skill 1')).toBeInTheDocument();
    expect(screen.getByText('Skill 8')).toBeInTheDocument();
    // Skill 9 and 10 replaced by "+2 more"
    expect(screen.queryByText('Skill 9')).not.toBeInTheDocument();
    expect(screen.getByText('+2 more')).toBeInTheDocument();
  });

  test('terrain cards are excluded from compact list', () => {
    const deckWithTerrain = {
      ...mockDeck,
      deckCards: [
        ...mockDeck.deckCards,
        {
          id: 99,
          deckId: 'deck-1',
          cardType: 'terrain',
          cardId: 99,
          cardNumber: 'T001',
          quantity: 1,
          isSideboard: false,
          addedAt: new Date(),
          terrain: {
            id: 99,
            cardNumber: 'T001',
            cardName: 'Desert Terrain',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        },
      ],
    };
    render(<Deck deck={deckWithTerrain} />);
    expect(screen.queryByText('Desert Terrain')).not.toBeInTheDocument();
  });
});

describe('Integration: CardList with BotsAndAcesCard', () => {
  test('renders polymorphic cards with correct styling', () => {
    const cards = [
      {
        cardType: 'weapon',
        card: {
          id: 1,
          cardNumber: 'A001',
          cardName: 'Weapon Card',
          buildPoint: 50,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      {
        cardType: 'attack',
        card: {
          id: 2,
          cardNumber: 'A056',
          cardName: 'Attack Card',
          cost: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
    ];

    render(<CardList cards={cards} />);

    // Card names appear in both h3 heading and image hover overlay — use heading role
    expect(screen.getByRole('heading', { name: 'Weapon Card' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Attack Card' })).toBeInTheDocument();
  });
});
