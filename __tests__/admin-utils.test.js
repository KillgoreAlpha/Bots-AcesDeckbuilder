jest.mock('next-auth/jwt', () => ({
  getToken: jest.fn(),
}));

const mockPrisma = {
  adminLog: { create: jest.fn() },
};
jest.mock('../lib/prisma', () => mockPrisma);

const { getToken } = require('next-auth/jwt');
const { requireAdmin, writeAdminLog } = require('../lib/adminUtils');
const { createMocks } = require('node-mocks-http');

describe('requireAdmin', () => {
  beforeEach(() => jest.clearAllMocks());

  test('returns 403 when token is null', async () => {
    getToken.mockResolvedValueOnce(null);
    const { req, res } = createMocks({ method: 'GET' });
    const result = await requireAdmin(req, res);
    expect(result).toBeNull();
    expect(res._getStatusCode()).toBe(403);
  });

  test('returns 403 when token.isAdmin is false', async () => {
    getToken.mockResolvedValueOnce({ id: 'u1', isAdmin: false });
    const { req, res } = createMocks({ method: 'GET' });
    const result = await requireAdmin(req, res);
    expect(result).toBeNull();
    expect(res._getStatusCode()).toBe(403);
  });

  test('returns { adminId } when token.isAdmin is true', async () => {
    getToken.mockResolvedValueOnce({ id: 'u1', isAdmin: true });
    const { req, res } = createMocks({ method: 'GET' });
    const result = await requireAdmin(req, res);
    expect(result).toEqual({ adminId: 'u1' });
    expect(res._getStatusCode()).not.toBe(403);
  });
});

describe('writeAdminLog', () => {
  test('calls prisma.adminLog.create with correct fields', async () => {
    mockPrisma.adminLog.create.mockResolvedValueOnce({});
    await writeAdminLog({
      adminId: 'a1',
      action: 'ban',
      targetType: 'user',
      targetId: 'u2',
      reason: 'spamming',
    });
    expect(mockPrisma.adminLog.create).toHaveBeenCalledWith({
      data: {
        adminId: 'a1',
        action: 'ban',
        targetType: 'user',
        targetId: 'u2',
        reason: 'spamming',
      },
    });
  });

  test('works without reason', async () => {
    mockPrisma.adminLog.create.mockResolvedValueOnce({});
    await writeAdminLog({ adminId: 'a1', action: 'unban', targetType: 'user', targetId: 'u2' });
    expect(mockPrisma.adminLog.create).toHaveBeenCalledWith({
      data: { adminId: 'a1', action: 'unban', targetType: 'user', targetId: 'u2', reason: undefined },
    });
  });
});
