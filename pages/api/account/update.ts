import { NextApiRequest, NextApiResponse } from 'next';
import { getToken } from 'next-auth/jwt';
import bcrypt from 'bcryptjs';
import prisma from '../../../lib/prisma';
import { parseRequestBody } from '../../../lib/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    const trimmedName: string | undefined = name !== undefined ? name.trim() : undefined;
    const normalizedEmail: string | undefined = email !== undefined ? email.toLowerCase() : undefined;

    if (trimmedName !== undefined && !trimmedName) {
      return res.status(400).json({ message: 'Username cannot be empty' });
    }
    if (normalizedEmail !== undefined && !EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Invalid email address' });
    }

    // One query covers both uniqueness checks instead of a sequential
    // findUnique per field, so changing name+email together costs a single
    // DB round trip.
    if (trimmedName !== undefined || normalizedEmail !== undefined) {
      const conflicts = await prisma.user.findMany({
        where: {
          OR: [
            ...(trimmedName !== undefined ? [{ name: trimmedName }] : []),
            ...(normalizedEmail !== undefined ? [{ email: normalizedEmail }] : []),
          ],
        },
        select: { id: true, name: true, email: true },
      });

      const nameTaken = trimmedName !== undefined
        && conflicts.some(c => c.id !== user.id && c.name === trimmedName);
      if (nameTaken) {
        return res.status(409).json({ message: 'Username already taken' });
      }

      const emailTaken = normalizedEmail !== undefined
        && conflicts.some(c => c.id !== user.id && c.email === normalizedEmail);
      if (emailTaken) {
        return res.status(409).json({ message: 'Email already in use' });
      }

      if (trimmedName !== undefined) updates.name = trimmedName;
      if (normalizedEmail !== undefined) updates.email = normalizedEmail;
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
