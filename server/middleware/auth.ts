import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { UserRole } from '@vendora/shared';

export interface AuthUserPayload {
  userId: string;
  id: string;
  _id: string;
  email: string;
  role: UserRole;
  name: string;
}

export interface AuthRequest extends Request {
  user?: AuthUserPayload;
}

interface DecodedToken {
  userId: string;
}

const auth = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    let token = req.header('Authorization');
    if (token && token.startsWith('Bearer ')) {
      token = token.replace('Bearer ', '');
    } else if (!token) {
      token = req.header('x-auth-token');
    }

    if (!token) {
      res.status(401).json({ message: 'No authentication token, access denied' });
      return;
    }

    try {
      const secret = process.env.JWT_SECRET;
      if (!secret) {
        res.status(500).json({ message: 'JWT_SECRET is not configured' });
        return;
      }

      const decoded = jwt.verify(token, secret) as DecodedToken;
      const user = await User.findById(decoded.userId);
      if (!user) {
        res.status(401).json({ message: 'User not found, access denied' });
        return;
      }

      const uid = String(user._id);
      req.user = {
        userId: uid,
        id: uid,
        _id: uid,
        email: user.email,
        role: user.role as UserRole,
        name: user.name
      };

      next();
    } catch (tokenError: unknown) {
      const msg = tokenError instanceof Error ? tokenError.message : 'Invalid token';
      console.error('Token verification error:', msg);
      res.status(401).json({ message: 'Token is invalid or expired' });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ message: 'Server error in authentication middleware' });
  }
};

export default auth;
