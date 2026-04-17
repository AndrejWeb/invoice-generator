import mongoose from 'mongoose';
import { Invoice, Payment, Client } from '../models/index.js';

export class DashboardService {
  static async getStats(userId: string) {
    const [paidInvoices, allInvoices, overdueInvoices, clientCount] = await Promise.all([
      Invoice.find({ userId, status: 'paid' }),
      Invoice.countDocuments({ userId }),
      Invoice.find({ userId, status: 'overdue' }),
      Client.countDocuments({ userId }),
    ]);

    const totalRevenue = paidInvoices.reduce((sum, inv) => sum + inv.total, 0);
    const totalOverdue = overdueInvoices.reduce((sum, inv) => sum + inv.total, 0);

    const outstandingInvoices = await Invoice.find({
      userId,
      status: { $in: ['sent', 'overdue'] },
    });
    const totalOutstanding = outstandingInvoices.reduce((sum, inv) => sum + (inv.total - inv.paidAmount), 0);

    const recentInvoices = await Invoice.find({ userId })
      .populate('clientId', 'name email company')
      .sort({ createdAt: -1 })
      .limit(5);

    // Monthly revenue for the last 12 months
    const now = new Date();
    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    const monthlyPayments = await Payment.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          paymentDate: { $gte: twelveMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$paymentDate' },
            month: { $month: '$paymentDate' },
          },
          revenue: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Build monthly revenue array (fill missing months with 0)
    const monthlyRevenue: { month: string; revenue: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const found = monthlyPayments.find(
        (p: any) => p._id.year === year && p._id.month === month
      );
      monthlyRevenue.push({
        month: date.toLocaleString('default', { month: 'short', year: 'numeric' }),
        revenue: found ? found.revenue : 0,
      });
    }

    return {
      totalRevenue,
      totalOutstanding,
      totalOverdue,
      invoiceCount: allInvoices,
      clientCount,
      recentInvoices,
      monthlyRevenue,
    };
  }
}
