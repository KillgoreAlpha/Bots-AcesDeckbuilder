jest.mock('next-auth/jwt', () => ({
  getToken: jest.fn(),
}));

jest.mock('next/server', () => ({
  NextResponse: {
    next: jest.fn(() => ({ status: 200, headers: new Map() })),
    redirect: jest.fn((url) => ({
      status: 302,
      headers: new Map([['location', url.toString()]]),
      url: url.toString(),
    })),
  },
}));

const { getToken } = require('next-auth/jwt');

function buildRequest(pathname, cookieValue = 'some-token') {
  return {
    cookies: {
      get: (name) => (name === 'next-auth.session-token' ? { value: cookieValue } : undefined),
    },
    nextUrl: { pathname, origin: 'http://localhost:3000' },
    url: `http://localhost:3000${pathname}`,
  };
}

const { middleware } = require('../middleware');

describe('middleware — admin guard', () => {
  beforeEach(() => jest.clearAllMocks());

  test('redirects non-admin to / when accessing /admin', async () => {
    getToken.mockResolvedValueOnce({ id: 'u1', isAdmin: false });
    const req = buildRequest('/admin');
    const res = await middleware(req);
    expect(res?.headers?.get('location') ?? res?.url).toMatch(/\/$/);
  });

  test('redirects unauthenticated user to / when accessing /admin/users', async () => {
    getToken.mockResolvedValueOnce(null);
    const req = buildRequest('/admin/users', undefined);
    const res = await middleware(req);
    expect(res?.headers?.get('location') ?? res?.url).toMatch(/\//);
  });

  test('allows admin to pass through /admin route', async () => {
    getToken.mockResolvedValueOnce({ id: 'u1', isAdmin: true });
    const req = buildRequest('/admin');
    const res = await middleware(req);
    expect(res?.status).not.toBe(302);
  });
});
