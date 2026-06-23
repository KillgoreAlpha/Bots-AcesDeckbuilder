jest.mock('next-auth/jwt', () => ({ getToken: jest.fn() }));
jest.mock('../lib/prisma', () => ({
  user: {
    findUnique: jest.fn(),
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
    // First findUnique call (fetch current user by id) returns CURRENT_USER
    prisma.user.findUnique.mockResolvedValue(CURRENT_USER);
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
    // First call returns CURRENT_USER (by id), second call (by name) returns a different user
    prisma.user.findUnique
      .mockResolvedValueOnce(CURRENT_USER)
      .mockResolvedValueOnce({ id: 'u2', name: 'takenname' });

    const { req, res } = createMocks({
      method: 'PUT',
      body: { name: 'takenname' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(409);
    expect(res._getJSONData().message).toBe('Username already taken');
  });

  test('returns 200 on successful name update with user.name but not user.email', async () => {
    // name lookup returns null (not taken)
    prisma.user.findUnique
      .mockResolvedValueOnce(CURRENT_USER)
      .mockResolvedValueOnce(null);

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
