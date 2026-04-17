import { Link } from 'react-router-dom';
import StatusBadge from '@/components/invoice/StatusBadge';
import type { Invoice } from '@/types';

interface RecentInvoicesProps {
  invoices: Invoice[];
  currency?: string;
}

export default function RecentInvoices({ invoices, currency = 'USD' }: RecentInvoicesProps) {
  const fmt = (v: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(v);

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
      <h3 className="text-lg font-semibold text-gray-50 mb-4">Recent Invoices</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-500 border-b border-gray-800">
              <th className="text-left py-3 font-medium">Invoice #</th>
              <th className="text-left py-3 font-medium">Client</th>
              <th className="text-right py-3 font-medium">Amount</th>
              <th className="text-center py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                <td className="py-3">
                  <Link to={`/invoices/${inv.id}`} className="text-indigo-400 hover:text-indigo-300">
                    {inv.invoiceNumber}
                  </Link>
                </td>
                <td className="py-3 text-gray-300">{inv.client?.name || '—'}</td>
                <td className="py-3 text-right text-gray-300">{fmt(inv.total)}</td>
                <td className="py-3 text-center">
                  <StatusBadge status={inv.status} />
                </td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-500">No invoices yet</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
