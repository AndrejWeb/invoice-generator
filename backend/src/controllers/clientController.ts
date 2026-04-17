import { Response, NextFunction } from 'express';
import { ClientService } from '../services/index.js';
import { AuthRequest } from '../middleware/index.js';

function paramId(req: AuthRequest): string {
  return req.params.id as string;
}

export class ClientController {
  static async list(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string | undefined;
      const sort = req.query.sort as string | undefined;

      const result = await ClientService.list(req.user!._id.toString(), { page, limit, search, sort });
      res.json(result);
    } catch (err: any) {
      next(err);
    }
  }

  static async getById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const client = await ClientService.getById(req.user!._id.toString(), paramId(req));
      res.json({ data: client });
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
      const client = await ClientService.create(req.user!._id.toString(), req.body);
      res.status(201).json({ data: client });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({ message: err.message });
        return;
      }
      next(err);
    }
  }

  static async update(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const client = await ClientService.update(req.user!._id.toString(), paramId(req), req.body);
      res.json({ data: client });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({ message: err.message });
        return;
      }
      next(err);
    }
  }

  static async delete(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await ClientService.delete(req.user!._id.toString(), paramId(req));
      res.json({ data: { message: 'Client deleted successfully' } });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({ message: err.message });
        return;
      }
      next(err);
    }
  }
}
