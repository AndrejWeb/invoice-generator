import { Response, NextFunction } from 'express';
import { InvoiceService } from '../services/index.js';
import { AuthRequest } from '../middleware/index.js';
import { generateInvoicePdf } from '../utils/pdfGenerator.js';

function paramId(req: AuthRequest): string {
  return req.params.id as string;
}

export class InvoiceController {
  static async list(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const status = req.query.status as string | undefined;
      const clientId = req.query.clientId as string | undefined;
      const search = req.query.search as string | undefined;
      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;
      const sort = req.query.sort as string | undefined;

      const result = await InvoiceService.list(req.user!._id.toString(), {
        page, limit, status, clientId, search, startDate, endDate, sort,
      });
      res.json(result);
    } catch (err: any) {
      next(err);
    }
  }

  static async getById(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const invoice = await InvoiceService.getById(req.user!._id.toString(), paramId(req));
      res.json({ data: invoice });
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
      const invoice = await InvoiceService.create(req.user!._id.toString(), req.body);
      res.status(201).json({ data: invoice });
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
      const invoice = await InvoiceService.update(req.user!._id.toString(), paramId(req), req.body);
      res.json({ data: invoice });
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
      await InvoiceService.delete(req.user!._id.toString(), paramId(req));
      res.json({ data: { message: 'Invoice deleted successfully' } });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({ message: err.message });
        return;
      }
      next(err);
    }
  }

  static async changeStatus(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status } = req.body;
      const invoice = await InvoiceService.changeStatus(req.user!._id.toString(), paramId(req), status);
      res.json({ data: invoice });
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({ message: err.message });
        return;
      }
      next(err);
    }
  }

  static async generatePdf(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const invoice = await InvoiceService.getById(req.user!._id.toString(), paramId(req));
      const user = req.user!;

      res.setHeader('Content-Type', 'application/pdf');
      const safeFilename = invoice.invoiceNumber.replace(/[^a-zA-Z0-9\-_]/g, '_');
      res.setHeader('Content-Disposition', `inline; filename="${safeFilename}.pdf"`);

      generateInvoicePdf(invoice, user, res);
    } catch (err: any) {
      if (err.statusCode) {
        res.status(err.statusCode).json({ message: err.message });
        return;
      }
      next(err);
    }
  }
}
