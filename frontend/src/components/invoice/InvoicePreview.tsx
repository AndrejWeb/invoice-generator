import StatusBadge from './StatusBadge';
import type { Invoice } from '@/types';

interface InvoicePreviewProps {
  invoice: Invoice;
  currency?: string;
}

export default function InvoicePreview({ invoice, currency = 'USD' }: InvoicePreviewProps) {
  const fmt = (v: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(v);

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-8">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-50">INVOICE</h2>
          <p className="text-lg text-indigo-400 mt-1">{invoice.invoiceNumber}</p>
        </div>
        <StatusBadge status={invoice.status} />
      </div>

      {/* Dates & Client */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h4 className="text-xs uppercase tracking-wide text-gray-500 mb-2">Bill To</h4>
          <p className="text-gray-50 font-medium">{invoice.client?.name || '—'}</p>
          <p className="text-gray-400 text-sm">{invoice.client?.company}</p>
          {invoice.client?.address && (
            <p className="text-gray-400 text-sm">
              {invoice.client.address.street}<br />
              {invoice.client.address.city}, {invoice.client.address.state} {invoice.client.address.zip}<br />
              {invoice.client.address.country}
            </p>
          )}
          <p className="text-gray-400 text-sm mt-1">{invoice.client?.email}</p>
        </div>
        <div className="text-right">
          <div className="mb-3">
            <span className="text-xs uppercase tracking-wide text-gray-500">Issue Date</span>
            <p className="text-gray-300">{new Date(invoice.issueDate).toLocaleDateString()}</p>
          </div>
          <div>
            <span className="text-xs uppercase tracking-wide text-gray-500">Due Date</span>
            <p className="text-gray-300">{new Date(invoice.dueDate).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Line Items */}
      <table className="w-full text-sm mb-8">
        <thead>
          <tr className="text-gray-500 border-b border-gray-700">
            <th className="text-left py-3 font-medium">Description</th>
            <th className="text-right py-3 font-medium">Qty</th>
            <th className="text-right py-3 font-medium">Price</th>
            <th className="text-right py-3 font-medium">Tax</th>
            <th className="text-right py-3 font-medium">Amount</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, i) => (
            <tr key={i} className="border-b border-gray-800/50">
              <td className="py-3 text-gray-300">{item.description}</td>
              <td className="py-3 text-right text-gray-300">{item.quantity}</td>
              <td className="py-3 text-right text-gray-300">{fmt(item.unitPrice)}</td>
              <td className="py-3 text-right text-gray-300">{item.taxRate}%</td>
              <td className="py-3 text-right text-gray-300">{fmt(item.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end">
        <div className="w-72 space-y-2 text-sm">
          <div className="flex justify-between text-gray-400">
            <span>Subtotal</span>
            <span>{fmt(invoice.subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-400">
            <span>Tax</span>
            <span>{fmt(invoice.taxTotal)}</span>
          </div>
          {invoice.discount?.value > 0 && (
            <div className="flex justify-between text-gray-400">
              <span>Discount{invoice.discount.type === 'percentage' ? ` (${invoice.discount.value}%)` : ''}</span>
              <span>
                -{invoice.discount.type === 'percentage'
                  ? fmt(invoice.subtotal * invoice.discount.value / 100)
                  : fmt(invoice.discount.value)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-xl font-bold text-gray-50 border-t border-gray-700 pt-3">
            <span>Total</span>
            <span>{fmt(invoice.total)}</span>
          </div>
          {invoice.paidAmount > 0 && (
            <div className="flex justify-between text-green-400">
              <span>Paid</span>
              <span>{fmt(invoice.paidAmount)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Notes & Terms */}
      {(invoice.notes || invoice.terms) && (
        <div className="mt-8 pt-6 border-t border-gray-800 grid grid-cols-2 gap-8">
          {invoice.notes && (
            <div>
              <h4 className="text-xs uppercase tracking-wide text-gray-500 mb-2">Notes</h4>
              <p className="text-sm text-gray-400 whitespace-pre-wrap">{invoice.notes}</p>
            </div>
          )}
          {invoice.terms && (
            <div>
              <h4 className="text-xs uppercase tracking-wide text-gray-500 mb-2">Terms</h4>
              <p className="text-sm text-gray-400 whitespace-pre-wrap">{invoice.terms}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
