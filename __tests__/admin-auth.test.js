jest.mock('next-auth/jwt', () => ({ getToken: jest.fn() }));

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
};
jest.mock('../lib/prisma', () => mockPrisma);
jest.mock('bcryptjs', () => ({ compare: jest.fn() }));
jest.mock('next-auth', () => ({
  __esModule: true,
  default: (config) => config,
}));
jest.mock('next-auth/providers/credentials', () => ({
  __esModule: true,
  default: (config) => config,
}));

const config = require('../pages/api/auth/[...nextauth]').default;
const { compare } = require('bcryptjs');

describe('NextAuth callbacks', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('signIn callback', () => {
    test('redirects to AccountSuspended when user is banned', async () => {
      const result = await config.callbacks.signIn({
        user: { id: 'u1', email: 'a@b.com', isBanned: true },
      });
      expect(result).toBe('/auth/signin?error=AccountSuspended');
    });

    test('returns true when user is not banned', async () => {
      const result = await config.callbacks.signIn({
        user: { id: 'u1', email: 'a@b.com', isBanned: false },
      });
      expect(result).toBe(true);
    });
  });

  describe('jwt callback', () => {
    test('copies isAdmin from user on initial sign-in', async () => {
      const token = await config.callbacks.jwt({
        token: {},
        user: { id: 'u1', email: 'a@b.com', isAdmin: true },
      });
      expect(token.isAdmin).toBe(true);
    });

    test('copies isAdmin = false when user is not admin', async () => {
      const token = await config.callbacks.jwt({
        token: {},
        user: { id: 'u1', email: 'a@b.com', isAdmin: false },
      });
      expect(token.isAdmin).toBe(false);
    });
  });

  describe('session callback', () => {
    test('copies isAdmin from token to session.user', async () => {
      const session = { user: { name: 'x', email: 'x@x.com' } };
      const result = await config.callbacks.session({
        session,
        token: { id: 'u1', email: 'x@x.com', name: 'x', image: null, isAdmin: true },
      });
      expect(result.user.isAdmin).toBe(true);
    });
  });
});
