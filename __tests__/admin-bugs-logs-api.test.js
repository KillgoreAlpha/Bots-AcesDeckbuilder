jest.mock('next-auth/jwt', () => ({ getToken: jest.fn() }));
jest.mock('fs');
jest.mock('path', () => ({ join: (...args) => args.join('/') }));

const mockPrisma = {
  adminLog: {
    create: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
  },
};
jest.mock('../lib/prisma', () => mockPrisma);

const { getToken } = require('next-auth/jwt');
const fs = require('fs');
const { createMocks } = require('node-mocks-http');

const SAMPLE_BUGS = [
  { id: 'bug-2', timestamp: '2026-06-22T10:00:00Z', description: 'newer', username: null },
  { id: 'bug-1', timestamp: '2026-06-21T10:00:00Z', description: 'older', username: 'alice' },
];

beforeEach(() => {
  jest.clearAllMocks();
  getToken.mockResolvedValue({ id: 'admin-1', isAdmin: true });
  mockPrisma.adminLog.create.mockResolvedValue({});
  fs.readFileSync.mockReturnValue(JSON.stringify(SAMPLE_BUGS));
  fs.writeFileSync.mockImplementation(() => {});
});

describe('GET /api/admin/bugs', () => {
  const handler = () => require('../pages/api/admin/bugs/index').default;

  test('returns 403 for non-admin', async () => {
    getToken.mockResolvedValue({ id: 'u1', isAdmin: false });
    const { req, res } = createMocks({ method: 'GET' });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(403);
  });

  test('returns bugs newest first', async () => {
    const { req, res } = createMocks({ method: 'GET' });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(200);
    const data = res._getJSONData();
    expect(data.bugs[0].id).toBe('bug-2');
  });
});

describe('DELETE /api/admin/bugs/[id]', () => {
  const handler = () => require('../pages/api/admin/bugs/[id]').default;

  test('removes the bug with the given id and writes log', async () => {
    const { req, res } = createMocks({ method: 'DELETE', query: { id: 'bug-1' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(200);
    const written = JSON.parse(fs.writeFileSync.mock.calls[0][1]);
    expect(written).toHaveLength(1);
    expect(written[0].id).toBe('bug-2');
    expect(mockPrisma.adminLog.create).toHaveBeenCalled();
  });

  test('returns 404 when bug id not found', async () => {
    const { req, res } = createMocks({ method: 'DELETE', query: { id: 'bug-missing' } });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(404);
  });
});

describe('GET /api/admin/logs', () => {
  const handler = () => require('../pages/api/admin/logs/index').default;

  test('returns paginated logs', async () => {
    const fakeLog = { id: 'l1', action: 'ban', targetType: 'user', targetId: 'u1', reason: null, createdAt: new Date(), admin: { name: 'Admin' } };
    mockPrisma.adminLog.findMany.mockResolvedValueOnce([fakeLog]);
    mockPrisma.adminLog.count.mockResolvedValueOnce(1);
    const { req, res } = createMocks({ method: 'GET', query: {} });
    await handler()(req, res);
    expect(res._getStatusCode()).toBe(200);
    const data = res._getJSONData();
    expect(data.logs).toHaveLength(1);
    expect(data.total).toBe(1);
  });
});
