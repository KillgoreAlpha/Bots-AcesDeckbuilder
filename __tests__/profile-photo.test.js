// Mock next-auth/jwt — both handlers use getToken, not getSession
jest.mock('next-auth/jwt', () => ({
  getToken: jest.fn(),
}));

const mockPrisma = {
  user: { update: jest.fn() },
};
jest.mock('../lib/prisma', () => ({ __esModule: true, default: mockPrisma }));
jest.mock('../lib/api', () => ({
  parseRequestBody: (body) => (typeof body === 'string' ? JSON.parse(body) : body),
}));

// Mock fs so we don't touch the real filesystem
jest.mock('fs', () => ({
  mkdirSync: jest.fn(),
  writeFileSync: jest.fn(),
  unlinkSync: jest.fn(),
  existsSync: jest.fn(() => true),
}));

const uploadHandler = require('../pages/api/account/upload-avatar').default;
const { getToken } = require('next-auth/jwt');

function makeReq(body, method = 'POST') {
  return {
    method,
    // Pass body as an object — the handler accesses req.body.field directly
    // (Next.js parses JSON bodies automatically; tests bypass that middleware)
    body,
    headers: { 'content-type': 'application/json' },
  };
}

function makeRes() {
  let statusCode = 200;
  const res = {
    status: jest.fn((code) => { statusCode = code; return res; }),
    json: jest.fn((data) => ({ statusCode, data })),
    getStatusCode: () => statusCode,
  };
  return res;
}

beforeEach(() => {
  jest.resetAllMocks();
  getToken.mockResolvedValue({ id: 'user-1', name: 'Test', email: 'test@example.com' });
  mockPrisma.user.update.mockResolvedValue({ id: 'user-1', image: '/uploads/avatars/user-1.jpg' });
  require('fs').existsSync.mockReturnValue(true);
});

describe('POST /api/account/upload-avatar', () => {
  const validBase64 = 'data:image/jpeg;base64,' + Buffer.from('fakeimagedata').toString('base64');

  test('returns 405 for non-POST requests', async () => {
    const res = makeRes();
    await uploadHandler(makeReq({}, 'GET'), res);
    expect(res.status).toHaveBeenCalledWith(405);
  });

  test('returns 401 when not authenticated', async () => {
    getToken.mockResolvedValue(null);
    const res = makeRes();
    await uploadHandler(makeReq({ image: validBase64 }), res);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('returns 400 when image is missing', async () => {
    const res = makeRes();
    await uploadHandler(makeReq({}), res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('returns 400 for invalid MIME type', async () => {
    const res = makeRes();
    await uploadHandler(makeReq({ image: 'data:image/gif;base64,abc123' }), res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('returns 200 and a cache-busted image path on valid JPEG upload', async () => {
    const fs = require('fs');
    const res = makeRes();
    await uploadHandler(makeReq({ image: validBase64 }), res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(fs.writeFileSync).toHaveBeenCalled();

    // Regression test: the path must include a cache-busting querystring so
    // the immutable long-cache header in pages/api/uploads/[...path].ts
    // doesn't cause a re-uploaded avatar to keep showing the old bytes.
    const expectedPath = expect.stringMatching(/^\/uploads\/avatars\/user-1\.jpg\?v=\d+$/);
    expect(mockPrisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'user-1' },
        data: { image: expectedPath },
      })
    );
    expect(res.json).toHaveBeenCalledWith({ image: expect.stringMatching(/^\/uploads\/avatars\/user-1\.jpg\?v=\d+$/) });
  });

  test('saves a PNG upload with a .png extension and removes a stale .jpg', async () => {
    const fs = require('fs');
    const validPng = 'data:image/png;base64,' + Buffer.from('fakepngdata').toString('base64');
    const res = makeRes();
    await uploadHandler(makeReq({ image: validPng }), res);

    expect(res.status).toHaveBeenCalledWith(200);
    const [writtenPath] = fs.writeFileSync.mock.calls[0];
    expect(writtenPath).toMatch(/user-1\.png$/);

    const unlinkedPaths = fs.unlinkSync.mock.calls.map(([p]) => p);
    expect(unlinkedPaths.some(p => p.endsWith('user-1.jpg'))).toBe(true);

    expect(mockPrisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { image: expect.stringMatching(/^\/uploads\/avatars\/user-1\.png\?v=\d+$/) },
      })
    );
  });

  test('returns 413 when payload exceeds 2MB', async () => {
    // ~3MB of base64 data
    const bigData = 'data:image/jpeg;base64,' + Buffer.alloc(3 * 1024 * 1024).toString('base64');
    const res = makeRes();
    await uploadHandler(makeReq({ image: bigData }), res);
    expect(res.status).toHaveBeenCalledWith(413);
  });
});

const removeHandler = require('../pages/api/account/remove-avatar').default;

describe('DELETE /api/account/remove-avatar', () => {
  test('returns 405 for non-DELETE requests', async () => {
    const res = makeRes();
    await removeHandler(makeReq({}, 'GET'), res);
    expect(res.status).toHaveBeenCalledWith(405);
  });

  test('returns 401 when not authenticated', async () => {
    getToken.mockResolvedValue(null);
    const res = makeRes();
    await removeHandler(makeReq({}, 'DELETE'), res);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  test('deletes file and clears User.image when file exists', async () => {
    const fs = require('fs');
    fs.existsSync.mockReturnValue(true);
    mockPrisma.user.update.mockResolvedValue({ id: 'user-1', image: null });
    const res = makeRes();
    await removeHandler(makeReq({}, 'DELETE'), res);
    expect(fs.unlinkSync).toHaveBeenCalled();
    expect(mockPrisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'user-1' }, data: { image: null } })
    );
    expect(res.json).toHaveBeenCalledWith({ success: true });
  });

  test('clears User.image even when file does not exist', async () => {
    const fs = require('fs');
    fs.existsSync.mockReturnValue(false);
    mockPrisma.user.update.mockResolvedValue({ id: 'user-1', image: null });
    const res = makeRes();
    await removeHandler(makeReq({}, 'DELETE'), res);
    expect(fs.unlinkSync).not.toHaveBeenCalled();
    expect(mockPrisma.user.update).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({ success: true });
  });
});
