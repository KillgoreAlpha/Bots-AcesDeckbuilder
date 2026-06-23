import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BotsAndAcesCard } from '../components/ui/BotsAndAcesCard';

var mockShowTooltip = jest.fn();
var mockHideTooltip = jest.fn();
jest.mock('../components/ui/CardTooltip', () => ({
  useCardTooltip: () => ({ showTooltip: mockShowTooltip, hideTooltip: mockHideTooltip }),
}));

// Mock next-auth
jest.mock('next-auth/react', () => ({
  useSession: () => ({ data: null, status: 'unauthenticated' })
}));

// Mock next/router
jest.mock('next/router', () => ({
  useRouter: () => ({ asPath: '/cards' })
}));

// Mock next/image
jest.mock('next/image', () => ({
  __esModule: true,
  default: ({ src, alt, className }) => <img src={src} alt={alt} className={className} />
}));

describe('BotsAndAcesCard Component', () => {
  const mockWeapon = {
    id: 1,
    cardNumber: 'W001',
    cardName: 'Beam Rifle',
    buildPoint: 80,
    attribute: 'Beam',
    type: 'Ranged',
    minRange: '2',
    maxRange: '8',
    damage: 120,
    durability: 5,
    class1: 'Energy',
    class2: 'Precision',
    imagePath: '/weapons/beam-rifle.png',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockAttack = {
    id: 2,
    cardNumber: 'AT001',
    cardName: 'Focused Beam Shot',
    cost: 25,
    baseWeapon: 'Beam Rifle',
    attackType: 'Special',
    minRange: '2',
    maxRange: '8',
    primaryDamage: 150,
    timing: 'Attack Phase',
    rank: 'A',
    effect: 'Ignores one point of armor',
    imagePath: '/attacks/focused-beam.png',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockSkill = {
    id: 3,
    cardNumber: 'SK001',
    cardName: 'Ace Pilot Training',
    cost: 20,
    rank: 'S',
    type: 'Passive',
    timing: 'Persistent',
    effect: 'Gain +1 Initiative at start of battle',
    imagePath: '/skills/ace-training.png',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockSubSystem = {
    id: 4,
    cardNumber: 'SS001',
    cardName: 'Magnetic Coating',
    cost: 25,
    type: 'Enhancement',
    durability: 3,
    uptime: 'Persistent',
    requirement: 'None',
    effect: 'Improve movement and evasion',
    imagePath: '/subsystems/magnetic-coating.png',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  const mockTerrain = {
    id: 5,
    cardNumber: 'T001',
    cardName: 'Urban Sprawl',
    tileAllotment: 3,
    effect: 'Provides cover and movement penalties',
    imagePath: '/terrain/urban-sprawl.png',
    createdAt: new Date(),
    updatedAt: new Date()
  };

  it('renders weapon card correctly', () => {
    const cardWithType = {
      cardType: 'weapon',
      card: mockWeapon
    };

    render(<BotsAndAcesCard cardWithType={cardWithType} />);

    // Card name appears in both h3 heading and image hover overlay — use heading role
    expect(screen.getByRole('heading', { name: 'Beam Rifle' })).toBeInTheDocument();
    expect(screen.getByText('Weapon')).toBeInTheDocument();
    expect(screen.getByText('#W001')).toBeInTheDocument();
    expect(screen.getByText('80 BP')).toBeInTheDocument();
    expect(screen.getByText('Beam')).toBeInTheDocument();
    expect(screen.getByText('2-8')).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();
  });

  it('renders attack card with cost correctly', () => {
    const cardWithType = {
      cardType: 'attack',
      card: mockAttack
    };

    render(<BotsAndAcesCard cardWithType={cardWithType} />);

    // Card name appears in both h3 heading and image hover overlay — use heading role
    expect(screen.getByRole('heading', { name: 'Focused Beam Shot' })).toBeInTheDocument();
    expect(screen.getByText('Attack')).toBeInTheDocument();
    expect(screen.getByText('#AT001')).toBeInTheDocument();
    expect(screen.getByText('25 BP')).toBeInTheDocument();
    expect(screen.getByText('Special')).toBeInTheDocument();
    // Base Weapon 'Beam Rifle' only appears once (in the card details, not in the image overlay)
    expect(screen.getByText('Beam Rifle')).toBeInTheDocument();
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('renders skill card with cost correctly', () => {
    const cardWithType = {
      cardType: 'skill',
      card: mockSkill
    };

    render(<BotsAndAcesCard cardWithType={cardWithType} />);

    // Card name appears in both h3 heading and image hover overlay — use heading role
    expect(screen.getByRole('heading', { name: 'Ace Pilot Training' })).toBeInTheDocument();
    expect(screen.getByText('Skill')).toBeInTheDocument();
    expect(screen.getByText('#SK001')).toBeInTheDocument();
    expect(screen.getByText('20 BP')).toBeInTheDocument();
    expect(screen.getByText('S')).toBeInTheDocument();
    expect(screen.getByText('Passive')).toBeInTheDocument();
  });

  it('renders sub-system card correctly', () => {
    const cardWithType = {
      cardType: 'sub_system',
      card: mockSubSystem
    };

    render(<BotsAndAcesCard cardWithType={cardWithType} />);

    // Card name appears in both h3 heading and image hover overlay — use heading role
    expect(screen.getByRole('heading', { name: 'Magnetic Coating' })).toBeInTheDocument();
    expect(screen.getByText('Sub-System')).toBeInTheDocument();
    expect(screen.getByText('#SS001')).toBeInTheDocument();
    expect(screen.getByText('25 BP')).toBeInTheDocument();
    expect(screen.getByText('Enhancement')).toBeInTheDocument();
  });

  it('renders terrain card correctly (no build points)', () => {
    const cardWithType = {
      cardType: 'terrain',
      card: mockTerrain
    };

    render(<BotsAndAcesCard cardWithType={cardWithType} />);

    // Card name appears in both h3 heading and image hover overlay — use heading role
    expect(screen.getByRole('heading', { name: 'Urban Sprawl' })).toBeInTheDocument();
    expect(screen.getByText('Terrain')).toBeInTheDocument();
    expect(screen.getByText('#T001')).toBeInTheDocument();
    expect(screen.queryByText('BP')).not.toBeInTheDocument(); // No build points for terrain
    expect(screen.getByText('3')).toBeInTheDocument(); // Tile allotment
  });

  const mockExtra = {
    id: 6,
    cardNumber: 'X1',
    cardName: 'Damage Tracker',
    type: 'Tracker',
    deck: null,
    durability: null,
    cost: null,
    doubleSided: false,
    effect: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockExtraDoubleSided = {
    ...mockExtra,
    cardNumber: 'X3',
    cardName: 'Score Tracker',
    doubleSided: true,
  };

  it('renders extra card correctly', () => {
    const cardWithType = { cardType: 'extra', card: mockExtra };
    render(<BotsAndAcesCard cardWithType={cardWithType} />);
    expect(screen.getByRole('heading', { name: 'Damage Tracker' })).toBeInTheDocument();
    expect(screen.getByText('Extra')).toBeInTheDocument();
    expect(screen.getByText('#X1')).toBeInTheDocument();
    expect(screen.queryByText('BP')).not.toBeInTheDocument();
  });

  it('shows flip button for double-sided extra cards', () => {
    const cardWithType = { cardType: 'extra', card: mockExtraDoubleSided };
    render(<BotsAndAcesCard cardWithType={cardWithType} />);
    expect(screen.getByRole('button', { name: 'Flip card' })).toBeInTheDocument();
  });

  it('does not show flip button for single-sided extra cards', () => {
    const cardWithType = { cardType: 'extra', card: mockExtra };
    render(<BotsAndAcesCard cardWithType={cardWithType} />);
    expect(screen.queryByRole('button', { name: 'Flip card' })).not.toBeInTheDocument();
  });

  it('does not show "Click image to flip" hint text for double-sided cards', () => {
    const cardWithType = { cardType: 'extra', card: mockExtraDoubleSided };
    render(<BotsAndAcesCard cardWithType={cardWithType} />);
    expect(screen.queryByText('Click image to flip')).not.toBeInTheDocument();
  });

  it('opens image modal when card image area is clicked', () => {
    const cardWithType = { cardType: 'weapon', card: mockWeapon };
    render(<BotsAndAcesCard cardWithType={cardWithType} />);

    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();

    const img = screen.getByRole('img', { name: /Beam Rifle/i });
    fireEvent.click(img);

    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('closes modal when close button is clicked', () => {
    const cardWithType = { cardType: 'weapon', card: mockWeapon };
    render(<BotsAndAcesCard cardWithType={cardWithType} />);

    const img = screen.getByRole('img', { name: /Beam Rifle/i });
    fireEvent.click(img);

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });

  it('clicking flip button does not open modal', () => {
    const cardWithType = { cardType: 'extra', card: mockExtraDoubleSided };
    render(<BotsAndAcesCard cardWithType={cardWithType} />);

    fireEvent.click(screen.getByRole('button', { name: 'Flip card' }));

    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });

  it('renders subtype tag for attack cards with attackType', () => {
    const attackWithType = {
      ...mockAttack,
      attackType: 'Standard Attack',
    };
    const cardWithType = { cardType: 'attack', card: attackWithType };
    render(<BotsAndAcesCard cardWithType={cardWithType} />);
    // 'Standard Attack' appears as a tag AND in the Category field
    expect(screen.getAllByText('Standard Attack').length).toBeGreaterThanOrEqual(1);
  });

  it('handles cards with no cost correctly', () => {
    const attackNoCost = { ...mockAttack, cost: null };
    const cardWithType = {
      cardType: 'attack',
      card: attackNoCost
    };

    render(<BotsAndAcesCard cardWithType={cardWithType} />);

    // Card name appears in both h3 heading and image hover overlay — use heading role
    expect(screen.getByRole('heading', { name: 'Focused Beam Shot' })).toBeInTheDocument();
    expect(screen.queryByText('BP')).not.toBeInTheDocument(); // No build points shown
  });

  it('displays correct card type colors', () => {
    const cardWithType = {
      cardType: 'weapon',
      card: mockWeapon
    };

    render(<BotsAndAcesCard cardWithType={cardWithType} />);

    const cardTypeLabel = screen.getByText('Weapon');
    expect(cardTypeLabel).toHaveClass('bg-red-600');
  });
});

describe('relatedCard tooltip', () => {
  const weaponCardWithType = { cardType: 'weapon', card: { id: 1, cardNumber: 'W001', cardName: 'Beam Rifle', buildPoint: 80, attribute: 'Beam', type: 'Ranged', minRange: '2', maxRange: '8', damage: 120, durability: 5, class1: 'Energy', class2: 'Precision', imagePath: '/weapons/beam-rifle.png', createdAt: new Date(), updatedAt: new Date() } };
  const relatedAttack = { cardNumber: 'AT001', cardType: 'attack', cardName: 'Focused Beam Shot' };

  beforeEach(() => {
    mockShowTooltip.mockReset();
    mockHideTooltip.mockReset();
  });

  it('calls showTooltip with relatedCard on mouseenter of card image', () => {
    render(<BotsAndAcesCard cardWithType={weaponCardWithType} relatedCard={relatedAttack} />);
    const imageWrapper = screen.getByRole('button', { name: 'View card image' });
    fireEvent.mouseEnter(imageWrapper);
    expect(mockShowTooltip).toHaveBeenCalledWith(relatedAttack);
  });

  it('calls hideTooltip on mouseleave of card image when relatedCard is set', () => {
    render(<BotsAndAcesCard cardWithType={weaponCardWithType} relatedCard={relatedAttack} />);
    const imageWrapper = screen.getByRole('button', { name: 'View card image' });
    fireEvent.mouseLeave(imageWrapper);
    expect(mockHideTooltip).toHaveBeenCalled();
  });

  it('does not call showTooltip on hover when relatedCard is not provided', () => {
    render(<BotsAndAcesCard cardWithType={weaponCardWithType} />);
    const imageWrapper = screen.getByRole('button', { name: 'View card image' });
    fireEvent.mouseEnter(imageWrapper);
    expect(mockShowTooltip).not.toHaveBeenCalled();
  });
});

describe('BotsAndAcesCard quantity prop', () => {
  const weaponCardWithType = {
    cardType: 'weapon',
    card: { id: 1, cardNumber: 'W001', cardName: 'Beam Rifle', buildPoint: 80, attribute: 'Beam', type: 'Ranged', minRange: '2', maxRange: '8', damage: 120, durability: 5, class1: 'Energy', createdAt: new Date(), updatedAt: new Date() },
  };

  it('does not show ×N when quantity is 1', () => {
    render(<BotsAndAcesCard cardWithType={weaponCardWithType} quantity={1} />);
    expect(screen.queryByText(/×1/)).not.toBeInTheDocument();
  });

  it('does not show ×N when quantity prop is omitted', () => {
    render(<BotsAndAcesCard cardWithType={weaponCardWithType} />);
    expect(screen.queryByText(/×\d/)).not.toBeInTheDocument();
  });

  it('shows ×N inline next to card name when quantity > 1', () => {
    render(<BotsAndAcesCard cardWithType={weaponCardWithType} quantity={3} />);
    expect(screen.getByText('×3')).toBeInTheDocument();
    // should be adjacent to the heading containing the card name
    const heading = screen.getByRole('heading', { name: /Beam Rifle/ });
    expect(heading).toBeInTheDocument();
  });
});
