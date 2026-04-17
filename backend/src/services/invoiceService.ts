import { Invoice, IInvoice, User, Payment } from '../models/index.js';

interface InvoiceListParams {
  page: number;
  limit: number;
  status?: string;
  clientId?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  sort?: string;
}

const ALLOWED_SORT_FIELDS = ['invoiceNumber', 'status', 'issueDate', 'dueDate', 'total', 'createdAt', 'updatedAt'];
const MAX_LIMIT = 100;
const VALID_STATUSES = ['draft', 'sent', 'paid', 'overdue', 'cancelled'];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class InvoiceService {
  static calculateTotals(items: IInvoice['items'], discount?: { type: string; value: number }) {
    let subtotal = 0;
    let taxTotal = 0;

    const calculatedItems = items.map((item) => {
      const amount = item.quantity * item.unitPrice;
      const tax = amount * (item.taxRate / 100);
      subtotal += amount;
      taxTotal += tax;
      return { ...item, amount };
    });

    let discountAmount = 0;
    if (discount && discount.value > 0) {
      if (discount.type === 'percentage') {
        discountAmount = (subtotal + taxTotal) * (discount.value / 100);
      } else {
        discountAmount = discount.value;
      }
    }

    const total = subtotal + taxTotal - discountAmount;

    return { items: calculatedItems, subtotal, taxTotal, total: Math.max(0, total) };
  }

  static async list(userId: string, params: InvoiceListParams) {
    const { page, status, clientId, search, startDate, endDate, sort } = params;
    const limit = Math.min(Math.max(params.limit, 1), MAX_LIMIT);
    const query: any = { userId };

    if (status && VALID_STATUSES.includes(status)) query.status = status;
    if (clientId) query.clientId = clientId;
    if (search) {
      query.invoiceNumber = { $regex: escapeRegex(search), $options: 'i' };
    }
    if (startDate || endDate) {
      query.issueDate = {};
      if (startDate) query.issueDate.$gte = new Date(startDate);
      if (endDate) query.issueDate.$lte = new Date(endDate);
    }

    let sortObj: any = { createdAt: -1 };
    if (sort) {
      const sortDir = sort.startsWith('-') ? -1 : 1;
      const sortField = sort.replace(/^-/, '');
      if (ALLOWED_SORT_FIELDS.includes(sortField)) {
        sortObj = { [sortField]: sortDir };
      }
    }

    const total = await Invoice.countDocuments(query);
    const invoices = await Invoice.find(query)
      .populate('clientId', 'name email company')
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(limit);

    return {
      data: invoices,
      meta: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  static async getById(userId: string, invoiceId: string): Promise<IInvoice> {
    const invoice = await Invoice.findOne({ _id: invoiceId, userId }).populate('clientId');
    if (!invoice) {
      throw Object.assign(new Error('Invoice not found'), { statusCode: 404 });
    }
    return invoice;
  }

  static async create(userId: string, data: Partial<IInvoice>): Promise<IInvoice> {
    const user = await User.findById(userId);
    if (!user) {
      throw Object.assign(new Error('User not found'), { statusCode: 404 });
    }

    const invoiceNumber = `${user.invoicePrefix}-${user.nextInvoiceNumber}`;
    user.nextInvoiceNumber += 1;
    await user.save();

    const { items: calculatedItems, subtotal, taxTotal, total } = this.calculateTotals(
      data.items || [],
      data.discount as any
    );

    const invoice = await Invoice.create({
      ...data,
      userId,
      invoiceNumber,
      items: calculatedItems,
      subtotal,
      taxTotal,
      total,
      currency: data.currency || user.currency,
    });

    return invoice.populate('clientId');
  }

  static async update(userId: string, invoiceId: string, data: Partial<IInvoice>): Promise<IInvoice> {
    const invoice = await Invoice.findOne({ _id: invoiceId, userId });
    if (!invoice) {
      throw Object.assign(new Error('Invoice not found'), { statusCode: 404 });
    }

    if (data.items) {
      const { items: calculatedItems, subtotal, taxTotal, total } = this.calculateTotals(
        data.items,
        (data.discount || invoice.discount) as any
      );
      data.items = calculatedItems as any;
      data.subtotal = subtotal;
      data.taxTotal = taxTotal;
      data.total = total;
    } else if (data.discount) {
      const { subtotal, taxTotal, total } = this.calculateTotals(
        invoice.items as any,
        data.discount as any
      );
      data.subtotal = subtotal;
      data.taxTotal = taxTotal;
      data.total = total;
    }

    const updated = await Invoice.findOneAndUpdate(
      { _id: invoiceId, userId },
      { $set: data },
      { new: true, runValidators: true }
    ).populate('clientId');

    if (!updated) {
      throw Object.assign(new Error('Invoice not found'), { statusCode: 404 });
    }
    return updated;
  }

  static async delete(userId: string, invoiceId: string): Promise<void> {
    const invoice = await Invoice.findOne({ _id: invoiceId, userId });
    if (!invoice) {
      throw Object.assign(new Error('Invoice not found'), { statusCode: 404 });
    }
    if (invoice.status !== 'draft') {
      throw Object.assign(new Error('Only draft invoices can be deleted'), { statusCode: 400 });
    }
    await Invoice.deleteOne({ _id: invoiceId });
    await Payment.deleteMany({ invoiceId });
  }

  static async changeStatus(userId: string, invoiceId: string, status: string): Promise<IInvoice> {
    const invoice = await Invoice.findOne({ _id: invoiceId, userId });
    if (!invoice) {
      throw Object.assign(new Error('Invoice not found'), { statusCode: 404 });
    }

    const allowedTransitions: Record<string, string[]> = {
      draft: ['sent', 'cancelled'],
      sent: ['paid', 'overdue', 'cancelled'],
      overdue: ['paid', 'cancelled'],
      paid: [],
      cancelled: [],
    };

    if (!allowedTransitions[invoice.status]?.includes(status)) {
      throw Object.assign(
        new Error(`Cannot change status from ${invoice.status} to ${status}`),
        { statusCode: 400 }
      );
    }

    invoice.status = status as any;
    if (status === 'paid') {
      invoice.paidAt = new Date();
      invoice.paidAmount = invoice.total;
    }
    await invoice.save();
    return invoice.populate('clientId');
  }
}
