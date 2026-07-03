import { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import bcrypt from 'bcryptjs';
import prisma from '../../../lib/prisma';
import { parseRequestBody } from '../../../lib/api';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const token = await getToken({ req, cookieName: 'next-auth.session-token' });
  if (!token?.id) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const { name, email, currentPassword, newPassword } = parseRequestBody(req.body);

  if (!name && !email && !newPassword) {
    return res.status(400).json({ message: 'No changes provided' });
  }

  try {
    const user = await prisma.user.findUnique({ where: { id: token.id as string } });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updates: Record<string, unknown> = {};

    if (name !== undefined) {
      const trimmedName = name.trim();
      if (!trimmedName) return res.status(400).json({ message: 'Username cannot be empty' });
      const existing = await prisma.user.findUnique({ where: { name: trimmedName } });
      if (existing && existing.id !== user.id) {
        return res.status(409).json({ message: 'Username already taken' });
      }
      updates.name = trimmedName;
    }

    if (email !== undefined) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) return res.status(400).json({ message: 'Invalid email address' });
      const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
      if (existing && existing.id !== user.id) {
        return res.status(409).json({ message: 'Email already in use' });
      }
      updates.email = email.toLowerCase();
    }

    if (newPassword) {
      if (newPassword.length < 8) {
        return res.status(400).json({ message: 'Password must be at least 8 characters' });
      }
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required to set a new password' });
      }
      if (!user.password) {
        return res.status(400).json({ message: 'No password set on this account' });
      }
      const valid = await bcrypt.compare(currentPassword, user.password);
      if (!valid) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
      updates.password = await bcrypt.hash(newPassword, 12);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: updates,
      select: { id: true, name: true },
    });

    return res.status(200).json({ message: 'Account updated successfully', user: updated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong' });
  }
}
