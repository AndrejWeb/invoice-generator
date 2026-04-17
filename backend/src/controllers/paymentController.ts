import { Response, NextFunction } from 'express';
import { PaymentService } from '../services/index.js';
import { AuthRequest } from '../middleware/index.js';

function paramId(req: AuthRequest): string {
  return req.params.id as string;
}

export class PaymentController {
  static async list(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const payments = await PaymentService.listByInvoice(req.user!._id.toString(), paramId(req));
      res.json({ data: payments });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({ message: err.message });
        return;
      }
      next(err);
    }
  }

  static async create(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const payment = await PaymentService.create(req.user!._id.toString(), paramId(req), req.body);
      res.status(201).json({ data: payment });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({ message: err.message });
        return;
      }
      next(err);
    }
  }
}
