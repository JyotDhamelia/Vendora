import express, { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import mongoose from 'mongoose';
import User from '../models/User';
import { validate } from '../middleware/validate';
import { LoginSchema, RegisterSchema } from '@vendora/shared';

const router = express.Router();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

router.post(
  '/register',
  validate(RegisterSchema),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, email, password, role } = req.body as {
        name: string;
        email: string;
        password: string;
        role: 'customer' | 'vendor';
      };

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        res.status(400).json({ message: 'User already exists' });
        return;
      }

      const user = new User({ name, email, password, role });
      await user.save();

      const secret = process.env.JWT_SECRET;
      if (!secret) {
        res.status(500).json({ message: 'JWT_SECRET is not configured' });
        return;
      }

      const token = jwt.sign({ userId: user._id }, secret, { expiresIn: '365d' });

      res.status(201).json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt
        }
      });
    } catch (error: unknown) {
      if (error instanceof mongoose.Error.ValidationError) {
        const firstErr = Object.values(error.errors)[0];
        res.status(400).json({ message: firstErr?.message || 'Validation failed' });
        return;
      }
      if ((error as { code?: number }).code === 11000) {
        res.status(400).json({ message: 'Email already exists' });
        return;
      }
      const msg = error instanceof Error ? error.message : 'Server error';
      res.status(500).json({ message: `Server error: ${msg}` });
    }
  }
);

router.post('/login', validate(LoginSchema), async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const user = await User.findOne({ email });

    if (!user) {
      res.status(400).json({ message: 'Invalid credentials' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(400).json({ message: 'Invalid credentials' });
      return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      res.status(500).json({ message: 'JWT_SECRET is not configured' });
      return;
    }

    const token = jwt.sign({ userId: user._id }, secret, { expiresIn: '365d' });

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Server error';
    res.status(500).json({ message: `Server error: ${msg}` });
  }
});

router.post('/forgot-password', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body as { email?: string };
    const user = await User.findOne({ email });
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const confirmationCode = Math.floor(100000 + Math.random() * 900000).toString();

    try {
      await User.findByIdAndUpdate(user._id, {
        resetPasswordToken: confirmationCode,
        resetPasswordExpire: new Date(Date.now() + 10 * 60 * 1000)
      });

      const mailOptions = {
        from: `"Vendora" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: 'Password Reset Confirmation Code',
        html: `
          <h1>Password Reset Request</h1>
          <p>Your confirmation code is: <strong>${confirmationCode}</strong></p>
          <p>This code will expire in 10 minutes.</p>
          <p>If you didn't request this, please ignore this email.</p>
        `
      };

      if (process.env.NODE_ENV !== 'test') {
        await transporter.sendMail(mailOptions);
      }

      res.json({ message: 'Confirmation code sent to email' });
    } catch (updateError) {
      await User.findByIdAndUpdate(user._id, {
        $unset: { resetPasswordToken: 1, resetPasswordExpire: 1 }
      });
      throw updateError;
    }
  } catch (error: unknown) {
    const err = error as { message?: string; code?: string };
    res.status(500).json({
      message: 'Server error',
      details: err.message,
      code: err.code
    });
  }
});

router.post('/verify-reset-code', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, code } = req.body as { email?: string; code?: string };
    const user = await User.findOne({
      email,
      resetPasswordToken: code,
      resetPasswordExpire: { $gt: new Date() }
    });

    if (!user) {
      res.status(400).json({ message: 'Invalid or expired confirmation code' });
      return;
    }

    res.json({ message: 'Code verified successfully' });
  } catch (error) {
    console.error('Verify code error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/reset-password', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, code, password } = req.body as {
      email?: string;
      code?: string;
      password?: string;
    };

    const user = await User.findOne({
      email,
      resetPasswordToken: code,
      resetPasswordExpire: { $gt: new Date() }
    });

    if (!user || !password) {
      res.status(400).json({ message: 'Invalid or expired confirmation code' });
      return;
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();
    res.json({ message: 'Password reset successful' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
