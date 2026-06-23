import { NextApiRequest, NextApiResponse } from 'next';
import crypto from 'crypto';
import { Resend } from 'resend';
import prisma from '../../../lib/prisma';

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Always return success to prevent email enumeration
    // Even if user doesn't exist, we pretend we sent an email
    if (!user || !user.email) {
      return res.status(200).json({
        message: 'If an account exists with that email, a reset link has been sent'
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour from now

    // Store token in database
    await prisma.verificationToken.create({
      data: {
        identifier: user.email,
        token: resetToken,
        expires: resetTokenExpiry,
      },
    });

    const protocol = (req.headers['x-forwarded-proto'] as string) || 'http';
    const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
    const resetUrl = `${protocol}://${host}/auth/reset-password?token=${resetToken}&email=${encodeURIComponent(user.email)}`;

    await resend.emails.send({
      from: 'Bots and Aces <no-reply@killgorealpha.com>',
      to: user.email,
      subject: 'Reset your password',
      html: `
        <p>Hi ${user.name || 'there'},</p>
        <p>You requested a password reset for your Bots and Aces account.</p>
        <p><a href="${resetUrl}">Click here to reset your password</a></p>
        <p>This link expires in 1 hour. If you didn't request this, you can ignore this email.</p>
      `,
    });

    return res.status(200).json({
      message: 'If an account exists with that email, a reset link has been sent',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({ 
      message: 'An error occurred. Please try again.' 
    });
  }
}
