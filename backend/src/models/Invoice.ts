import mongoose, { Schema, Document } from 'mongoose';

export interface IInvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  amount: number;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
export type DiscountType = 'percentage' | 'fixed';

export interface IInvoice extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  clientId: mongoose.Types.ObjectId;
  invoiceNumber: string;
  status: InvoiceStatus;
  issueDate: Date;
  dueDate: Date;
  items: IInvoiceItem[];
  subtotal: number;
  taxTotal: number;
  discount: {
    type: DiscountType;
    value: number;
  };
  total: number;
  notes?: string;
  terms?: string;
  paidAt?: Date;
  paidAmount: number;
  paymentMethod?: string;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

const invoiceItemSchema = new Schema<IInvoiceItem>(
  {
    description: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    taxRate: { type: Number, default: 0, min: 0 },
    amount: { type: Number, required: true },
  },
  { _id: false }
);

const invoiceSchema = new Schema<IInvoice>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    clientId: { type: Schema.Types.ObjectId, ref: 'Client', required: true },
    invoiceNumber: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'],
      default: 'draft',
    },
    issueDate: { type: Date, required: true },
    dueDate: { type: Date, required: true },
    items: [invoiceItemSchema],
    subtotal: { type: Number, required: true, default: 0 },
    taxTotal: { type: Number, required: true, default: 0 },
    discount: {
      type: {
        type: String,
        enum: ['percentage', 'fixed'],
        default: 'fixed',
      },
      value: { type: Number, default: 0 },
    },
    total: { type: Number, required: true, default: 0 },
    notes: { type: String, default: '' },
    terms: { type: String, default: '' },
    paidAt: { type: Date },
    paidAmount: { type: Number, default: 0 },
    paymentMethod: { type: String, default: '' },
    currency: { type: String, default: 'USD' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc: any, ret: Record<string, any>) => {
        ret.id = ret._id;
        if (ret.clientId && typeof ret.clientId === 'object' && ret.clientId._id) {
          ret.client = ret.clientId;
          ret.client.id = ret.client._id;
          delete ret.client.__v;
          ret.clientId = ret.client._id;
        }
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (_doc: any, ret: Record<string, any>) => {
        ret.id = ret._id;
        if (ret.clientId && typeof ret.clientId === 'object' && ret.clientId._id) {
          ret.client = ret.clientId;
          ret.client.id = ret.client._id;
          delete ret.client.__v;
          ret.clientId = ret.client._id;
        }
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Invoice = mongoose.model<IInvoice>('Invoice', invoiceSchema);
