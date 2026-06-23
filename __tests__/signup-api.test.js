// Mock Prisma and bcryptjs before requiring the handler
jest.mock('../lib/prisma', () => ({
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
}));

jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashed'),
}));

const { createMocks } = require('node-mocks-http');
const prisma = require('../lib/prisma');
const handler = require('../pages/api/auth/signup').default;

describe('POST /api/auth/signup', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockResolvedValue({
      id: 'u1',
      name: 'testuser',
      createdAt: new Date(),
    });
  });

  test('returns 405 for non-POST requests', async () => {
    const { req, res } = createMocks({ method: 'GET' });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(405);
    expect(res._getJSONData().message).toMatch(/method not allowed/i);
  });

  test('returns 400 if name is missing', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { email: 'test@example.com', password: 'password123' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(400);
  });

  test('returns 400 if name is empty string', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { name: '   ', email: 'test@example.com', password: 'password123' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(400);
  });

  test('returns 400 if email is missing', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { name: 'testuser', password: 'password123' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(400);
  });

  test('returns 400 if password is missing', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { name: 'testuser', email: 'test@example.com' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(400);
  });

  test('returns 400 if password is shorter than 8 chars', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { name: 'testuser', email: 'test@example.com', password: 'short' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(400);
    expect(res._getJSONData().message).toMatch(/8 characters/i);
  });

  test('returns 400 for invalid email format', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { name: 'testuser', email: 'not-an-email', password: 'password123' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(400);
    expect(res._getJSONData().message).toMatch(/invalid email/i);
  });

  test('returns 409 with "Username already taken" if username is taken', async () => {
    // First findUnique (by name) returns an existing user
    prisma.user.findUnique.mockResolvedValueOnce({ id: 'existing', name: 'testuser' });

    const { req, res } = createMocks({
      method: 'POST',
      body: { name: 'testuser', email: 'test@example.com', password: 'password123' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(409);
    expect(res._getJSONData().message).toBe('Username already taken');
  });

  test('returns 409 with email conflict message if email is already registered', async () => {
    // First findUnique (by name) → null, second (by email) → existing user
    prisma.user.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'existing', email: 'test@example.com' });

    const { req, res } = createMocks({
      method: 'POST',
      body: { name: 'newuser', email: 'test@example.com', password: 'password123' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(409);
    expect(res._getJSONData().message).toMatch(/email already exists|email already/i);
  });

  test('returns 201 on success with user.id and user.name but not user.email', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { name: 'testuser', email: 'test@example.com', password: 'password123' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(201);

    const body = res._getJSONData();
    expect(body.user).toHaveProperty('id');
    expect(body.user).toHaveProperty('name');
    expect(body.user).not.toHaveProperty('email');
  });

  test('calls prisma.user.create with trimmed name and lowercased email on success', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: { name: '  TestUser  ', email: 'TEST@EXAMPLE.COM', password: 'password123' },
    });
    await handler(req, res);
    expect(res._getStatusCode()).toBe(201);

    expect(prisma.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          name: 'TestUser',
          email: 'test@example.com',
        }),
      })
    );
  });
});
