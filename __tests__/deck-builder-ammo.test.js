/**
 * @jest-environment jsdom
 */

import { calculateTotalBuildPoints } from '../lib/clientDeckValidation';

jest.mock('next/router', () => ({ useRouter: jest.fn() }));
jest.mock('next-auth/react', () => ({ useSession: jest.fn() }));

// ─── calculateTotalBuildPoints bpOverride unit tests ───────────────────────

describe('calculateTotalBuildPoints — bpOverride', () => {
  const baseWeapon = {
    cardType: 'weapon',
    cardId: 1,
    cardNumber: 'A001',
    quantity: 1,
    card: { id: 1, cardName: 'Super Bazooka', cardNumber: 'A001', buildPoint: 100 },
  };
  const ammoWithBpOverride = {
    cardType: 'weapon',
    cardId: 2,
    cardNumber: 'A046',
    quantity: 3,
    bpOverride: 0,
    card: { id: 2, cardName: 'Explosive Rocket', cardNumber: 'A046', buildPoint: 5 },
  };
  const ammoWithoutBpOverride = {
    cardType: 'weapon',
    cardId: 3,
    cardNumber: 'A047',
    quantity: 3,
    card: { id: 3, cardName: 'Beam Slug', cardNumber: 'A047', buildPoint: 5 },
  };

  it('excludes ammo with bpOverride: 0 from total BP', () => {
    const total = calculateTotalBuildPoints([baseWeapon, ammoWithBpOverride], 1);
    // pilotLevel 1 = 0 extra BP; weapon = 100; ammo has bpOverride 0 → 0 * 3 = 0
    expect(total).toBe(100);
  });

  it('includes ammo without bpOverride in total BP normally', () => {
    const total = calculateTotalBuildPoints([baseWeapon, ammoWithoutBpOverride], 1);
    // weapon = 100; ammo = 5 * 3 = 15 → total = 115
    expect(total).toBe(115);
  });
});
