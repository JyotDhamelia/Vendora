import express, { Request, Response } from 'express';
import auth, { AuthRequest } from '../middleware/auth';
import User from '../models/User';

const router = express.Router();

const isValidPhone = (phone: string): boolean => /^\d{10}$/.test(phone);
const isValidEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isValidName = (name: string): boolean => /^[a-zA-Z\s]{2,50}$/.test(name);

router.get('/test', (_req: Request, res: Response): void => {
  res.json({ message: 'Users route is working' });
});

router.put('/profile', auth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const { name, phone, address, secondaryEmail } = req.body as {
      name?: string;
      phone?: string;
      address?: string;
      secondaryEmail?: string;
    };

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if (!name || !name.trim()) {
      res.status(400).json({ message: 'Name is required' });
      return;
    }

    if (!isValidName(name.trim())) {
      res.status(400).json({
        message: 'Name must be between 2 and 50 characters and contain only letters and spaces'
      });
      return;
    }

    const updates: Record<string, unknown> = {
      name: name.trim()
    };

    if (phone !== undefined) {
      if (phone.trim()) {
        if (!isValidPhone(phone.trim())) {
          res.status(400).json({ message: 'Phone number must be exactly 10 digits' });
          return;
        }
        updates.phone = phone.trim();
      } else {
        updates.phone = null;
      }
    }

    if (address !== undefined) {
      if (typeof address === 'string' && address.trim()) {
        if (address.trim().length < 5 || address.trim().length > 200) {
          res.status(400).json({ message: 'Address must be between 5 and 200 characters' });
          return;
        }
        updates['address.street'] = address.trim();
      } else {
        updates['address.street'] = null;
      }
    }

    if (secondaryEmail !== undefined) {
      if (secondaryEmail.trim()) {
        if (!isValidEmail(secondaryEmail.trim())) {
          res.status(400).json({ message: 'Invalid secondary email format' });
          return;
        }
        if (secondaryEmail.trim().toLowerCase() === user.email.toLowerCase()) {
          res.status(400).json({
            message: 'Secondary email cannot be the same as your primary email'
          });
          return;
        }
        updates.secondaryEmail = secondaryEmail.trim().toLowerCase();
      } else {
        updates.secondaryEmail = null;
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.json({
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      phone: updatedUser.phone || '',
      address: updatedUser.address || {},
      secondaryEmail: updatedUser.secondaryEmail || '',
      createdAt: updatedUser.createdAt
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ValidationError') {
      res.status(400).json({ message: error.message });
      return;
    }
    res.status(500).json({ message: 'Error updating profile' });
  }
});

export default router;
