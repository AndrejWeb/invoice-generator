import { Response, NextFunction } from 'express';
import { AuthService } from '../services/index.js';
import { AuthRequest } from '../middleware/index.js';

export class AuthController {
  static async register(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email, password } = req.body;
      const result = await AuthService.register({ name, email, password });
      res.status(201).json({ data: { user: result.user, token: result.token } });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({ message: err.message });
        return;
      }
      next(err);
    }
  }

  static async login(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;
      const result = await AuthService.login(email, password);
      res.json({ data: { user: result.user, token: result.token } });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({ message: err.message });
        return;
      }
      next(err);
    }
  }

  static async me(req: AuthRequest, res: Response): Promise<void> {
    res.json({ data: req.user });
  }

  static async updateProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await AuthService.updateProfile(req.user!._id.toString(), req.body);
      res.json({ data: user });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({ message: err.message });
        return;
      }
      next(err);
    }
  }

  static async changePassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { currentPassword, newPassword } = req.body;
      await AuthService.changePassword(req.user!._id.toString(), currentPassword, newPassword);
      res.json({ data: { message: 'Password changed successfully' } });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({ message: err.message });
        return;
      }
      next(err);
    }
  }
}
