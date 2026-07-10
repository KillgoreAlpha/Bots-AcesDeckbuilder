import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const sessionCookie = request.cookies.get('next-auth.session-token') as
    | { value: string }
    | string
    | undefined;
  const cookieValue = typeof sessionCookie === 'string' ? sessionCookie : sessionCookie?.value;

  if (pathname.startsWith('/admin')) {
    const token = cookieValue
      ? await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET, cookieName: 'next-auth.session-token' }).catch(() => null)
      : null;
    if (!token?.isAdmin || token.isBanned) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return NextResponse.next();
  }

  if (cookieValue) {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
      cookieName: 'next-auth.session-token',
    }).catch(() => null);

    if (!token || token.isBanned) {
      const response = NextResponse.next();
      response.cookies.set('next-auth.session-token', '', {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: false,
        maxAge: 0,
      });
      return response;
    }
  }

  return NextResponse.next();
}

// Run on all routes except NextAuth's own API routes and static assets
export const config = {
  matcher: ['/((?!api/auth|_next/static|_next/image|favicon.ico).*)'],
};
