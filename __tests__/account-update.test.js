jest.mock('next-auth/jwt', () => ({ getToken: jest.fn() }));
jest.mock('../lib/prisma', () => ({
  user: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
  },
}));
jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));
jest.mock('../lib/api', () => ({
  parseRequestBody: jest.fn((b) => b),
}));

const { createMocks } = require('node-mocks-http');
const { getToken } = require('next-auth/jwt');
const prisma = require('../lib/prisma');
const bcrypt = require('bcryptjs');
const handler = require('../pages/api/account/update').default;

const CURRENT_USER = {
  id: 'u1',
  name: 'existing',
  email: 'e@e.com',
  password: 'hashed',
};

describe('PUT /api/account/update', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getToken.mockResolvedValue({ id: 'u1' });
    // findUnique fetches the current user by id; findMany covers the
    // combined name/email uniqueness check.
    prisma.user.findUnique.mockResolvedValue(CURRENT_USER);
    prisma.user.findMany.mockResolvedValue([]);
    prisma.user.update.mockResolvedValue({ id: 'u1', name: 'newname' });
    bcrypt.compare.mockResolvedValue(true);
    bcrypt.hash.mockResolvedValue('newhashed');
  });

  test('returns 405 for non-PUT requests', async () => {
    const { req, res } = createMocks({ method: 'POST' });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(405);
  });

  test('returns 401 if no auth token', async () => {
    getToken.mockResolvedValue(null);
    const { req, res } = createMocks({
      method: 'PUT',
      body: { name: 'newname' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(401);
  });

  test('returns 400 if no fields are provided', async () => {
    const { req, res } = createMocks({
      method: 'PUT',
      body: {},
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(400);
    expect(res._getJSONData().message).toMatch(/no changes/i);
  });

  test('returns 409 with "Username already taken" if name is taken by a different user', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(CURRENT_USER);
    prisma.user.findMany.mockResolvedValueOnce([{ id: 'u2', name: 'takenname', email: 'other@e.com' }]);

    const { req, res } = createMocks({
      method: 'PUT',
      body: { name: 'takenname' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(409);
    expect(res._getJSONData().message).toBe('Username already taken');
  });

  test('returns 200 on successful name update with user.name but not user.email', async () => {
    prisma.user.findUnique.mockResolvedValueOnce(CURRENT_USER);
    prisma.user.findMany.mockResolvedValueOnce([]);

    const { req, res } = createMocks({
      method: 'PUT',
      body: { name: 'newname' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(200);

    const body = res._getJSONData();
    expect(body.user).toHaveProperty('name');
    expect(body.user).not.toHaveProperty('email');
  });

  test('checks name+email uniqueness in a single query instead of one per field', async () => {
    const { req, res } = createMocks({
      method: 'PUT',
      body: { name: 'newname', email: 'new@e.com' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(200);
    expect(prisma.user.findMany).toHaveBeenCalledTimes(1);
    const [args] = prisma.user.findMany.mock.calls[0];
    expect(args.where.OR).toEqual(
      expect.arrayContaining([{ name: 'newname' }, { email: 'new@e.com' }])
    );
  });

  test('returns 409 with "Email already in use" if email is taken by a different user', async () => {
    prisma.user.findMany.mockResolvedValueOnce([{ id: 'u2', name: 'other', email: 'taken@e.com' }]);

    const { req, res } = createMocks({
      method: 'PUT',
      body: { email: 'taken@e.com' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(409);
    expect(res._getJSONData().message).toBe('Email already in use');
  });

  test('returns 400 if newPassword is shorter than 8 chars', async () => {
    const { req, res } = createMocks({
      method: 'PUT',
      body: { newPassword: 'short', currentPassword: 'hashed' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(400);
    expect(res._getJSONData().message).toMatch(/8 characters/i);
  });

  test('returns 400 if currentPassword is wrong', async () => {
    bcrypt.compare.mockResolvedValue(false);

    const { req, res } = createMocks({
      method: 'PUT',
      body: { newPassword: 'newpassword123', currentPassword: 'wrongpassword' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(400);
    expect(res._getJSONData().message).toMatch(/incorrect|wrong/i);
  });
});
