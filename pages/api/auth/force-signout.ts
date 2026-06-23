import { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const expired = 'Thu, 01 Jan 1970 00:00:00 GMT';
  res.setHeader('Set-Cookie', [
    `next-auth.session-token=; Path=/; Expires=${expired}; HttpOnly; SameSite=Lax`,
    `next-auth.csrf-token=; Path=/; Expires=${expired}; HttpOnly; SameSite=Lax`,
    `next-auth.callback-url=; Path=/; Expires=${expired}; SameSite=Lax`,
    `__Secure-next-auth.session-token=; Path=/; Expires=${expired}; HttpOnly; SameSite=Lax; Secure`,
    `__Secure-next-auth.csrf-token=; Path=/; Expires=${expired}; HttpOnly; SameSite=Lax; Secure`,
    `__Secure-next-auth.callback-url=; Path=/; Expires=${expired}; SameSite=Lax; Secure`,
  ]);
  res.redirect(302, '/auth/signin');
}
