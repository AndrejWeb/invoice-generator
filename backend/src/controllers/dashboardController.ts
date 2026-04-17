import { Response, NextFunction } from 'express';
import { DashboardService } from '../services/index.js';
import { AuthRequest } from '../middleware/index.js';

export class DashboardController {
  static async getStats(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await DashboardService.getStats(req.user!._id.toString());
      res.json({ data: stats });
    } catch (err: any) {
      next(err);
    }
  }
}
