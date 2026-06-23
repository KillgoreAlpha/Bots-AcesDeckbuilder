import { NextApiRequest, NextApiResponse } from 'next';
import bcrypt from 'bcryptjs';
import prisma from '../../../lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { email, password, name } = req.body;

    // Validation
    if (!email || !password || !name) {
      return res.status(400).json({
        message: 'Username, email, and password are required'
      });
    }

    const trimmedName = name.trim();
    if (!trimmedName) {
      return res.status(400).json({ message: 'Username is required' });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long'
      });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: 'Invalid email format'
      });
    }

    // Check if username is already taken
    const existingName = await prisma.user.findUnique({
      where: { name: trimmedName },
    });
    if (existingName) {
      return res.status(409).json({ message: 'Username already taken' });
    }

    // Check if email is already registered
    const existingEmail = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    if (existingEmail) {
      return res.status(409).json({
        message: 'An account with this email already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        password: hashedPassword,
        name: trimmedName,
        emailVerified: null,
      },
      select: {
        id: true,
        name: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      message: 'Account created successfully',
      user: { id: user.id, name: user.name },
    });
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ 
      message: 'An error occurred during signup. Please try again.' 
    });
  }
}
