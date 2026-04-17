import { Payment, Invoice, IPayment } from '../models/index.js';

export class PaymentService {
  static async listByInvoice(userId: string, invoiceId: string): Promise<IPayment[]> {
    const invoice = await Invoice.findOne({ _id: invoiceId, userId });
    if (!invoice) {
      throw Object.assign(new Error('Invoice not found'), { statusCode: 404 });
    }
    return Payment.find({ invoiceId }).sort({ paymentDate: -1 });
  }

  static async create(userId: string, invoiceId: string, data: Partial<IPayment>): Promise<IPayment> {
    const invoice = await Invoice.findOne({ _id: invoiceId, userId });
    if (!invoice) {
      throw Object.assign(new Error('Invoice not found'), { statusCode: 404 });
    }

    if (invoice.status === 'cancelled') {
      throw Object.assign(new Error('Cannot add payment to cancelled invoice'), { statusCode: 400 });
    }
    if (invoice.status === 'draft') {
      throw Object.assign(new Error('Cannot add payment to draft invoice'), { statusCode: 400 });
    }

    const payment = await Payment.create({
      ...data,
      invoiceId,
      userId,
    });

    invoice.paidAmount = (invoice.paidAmount || 0) + payment.amount;
    if (invoice.paidAmount >= invoice.total) {
      invoice.status = 'paid';
      invoice.paidAt = new Date();
      invoice.paymentMethod = payment.paymentMethod;
    }
    await invoice.save();

    return payment;
  }
}
