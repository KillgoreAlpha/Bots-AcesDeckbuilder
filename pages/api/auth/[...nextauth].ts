
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "../../../lib/prisma";
import { Session } from "../../../lib/session";
import bcrypt from "bcryptjs";

export default NextAuth({
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 60 * 60, // re-run jwt callback at most once per hour
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NEXTAUTH_URL?.startsWith('https://') ?? false,
      }
    },
  },
  useSecureCookies: process.env.NEXTAUTH_URL?.startsWith('https://') ?? false,
  pages: {
    signIn: "/auth/signin",
    signOut: "/",
    error: "/auth/error",
    newUser: "/deck-builder",
  },
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Email and Password",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "your@email.com" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            console.log('[NextAuth] Missing credentials');
            throw new Error("Email and password are required");
          }

          console.log('[NextAuth] Attempting login for:', credentials.email);

          const user = await prisma.user.findUnique({
            where: { email: credentials.email.toLowerCase() }
          });

          if (!user || !user.password) {
            console.log('[NextAuth] User not found:', credentials.email);
            throw new Error("No account found with this email");
          }

          console.log('[NextAuth] User found, verifying password');

          const isValid = await bcrypt.compare(credentials.password, user.password);

          if (!isValid) {
            console.log('[NextAuth] Invalid password for user:', credentials.email);
            throw new Error("Invalid password");
          }

          console.log('[NextAuth] Login successful for:', user.email);

          // Update last login
          await prisma.user.update({
            where: { id: user.id },
            data: { lastLogin: new Date() }
          });

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.image,
            isAdmin: user.isAdmin,
            isBanned: user.isBanned,
          };
        } catch (error) {
          console.error('[NextAuth] Authorization error:', error);
          throw error;
        }
      }
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if ((user as any).isBanned) {
        return '/auth/signin?error=AccountSuspended';
      }
      return true;
    },
    async redirect({ url, baseUrl }) {
      console.log('[NextAuth] redirect callback - url:', url, 'baseUrl:', baseUrl);

      // Normalize to full URL so all checks work the same way
      const fullUrl = url.startsWith('/') ? `${baseUrl}${url}` : url;

      // After sign-in, avoid landing on auth pages — redirect to deck-builder instead
      const authPaths = ['/auth/signin', '/auth/signup', '/auth/forgot-password', '/auth/reset-password'];
      try {
        const pathname = new URL(fullUrl).pathname;
        if (authPaths.some(p => pathname.startsWith(p))) {
          return `${baseUrl}/deck-builder`;
        }
      } catch (_) {}

      // Allow any same-origin URL that isn't an auth page
      if (fullUrl.startsWith(baseUrl)) {
        return fullUrl;
      }

      return `${baseUrl}/deck-builder`;
    },
    async jwt({ token, user }) {
      if (user) {
        // Initial sign-in — copy all fields from authorize() return value
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
        token.image = user.image ?? null;
        token.isAdmin = (user as any).isAdmin ?? false;
      } else if (token.id) {
        // Subsequent requests — re-read image and isAdmin from DB so changes are reflected
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { image: true, isAdmin: true },
        });
        token.image = dbUser?.image ?? null;
        token.isAdmin = dbUser?.isAdmin ?? false;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user = {
          ...session.user,
          id: token.id as string,
          email: token.email as string,
          name: token.name as string,
          image: (token.image as string | null) ?? null,
          isAdmin: token.isAdmin ?? false,
        };
      }
      return session;
    },
  },
  debug: true,
});
