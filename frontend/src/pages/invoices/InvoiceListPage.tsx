import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye, Pencil, Trash2, FileText } from 'lucide-react';
import { useInvoices, useDeleteInvoice } from '@/hooks/useInvoices';
import { useAuth } from '@/hooks/useAuth';
import type { InvoiceStatus } from '@/types';
import StatusBadge from '@/components/invoice/StatusBadge';
import Button from '@/components/ui/Button';
import SearchBar from '@/components/ui/SearchBar';
import Pagination from '@/components/ui/Pagination';
import EmptyState from '@/components/ui/EmptyState';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const statusFilters: { value: string; label: string }[] = [
  { value: '', label: 'All Statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'sent', label: 'Sent' },
  { value: 'paid', label: 'Paid' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function InvoiceListPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const currency = user?.currency || 'USD';
  const { data, isLoading } = useInvoices(page, (status || undefined) as InvoiceStatus | undefined, search);
  const deleteInvoice = useDeleteInvoice();

  const fmt = (v: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(v);

  const invoices = Array.isArray(data) ? data : (data?.data ?? []);
  const meta = Array.isArray(data) ? undefined : data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-50">Invoices</h1>
        <Link to="/invoices/new">
          <Button><Plus size={18} /> New Invoice</Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search invoices..." />
        </div>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {statusFilters.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : invoices.length === 0 ? (
        <EmptyState
          icon={<FileText size={48} />}
          title="No invoices found"
          description="Create your first invoice to get started"
          action={<Link to="/invoices/new"><Button>Create Invoice</Button></Link>}
        />
      ) : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-gray-800">
                  <th className="text-left px-6 py-4 font-medium">Invoice #</th>
                  <th className="text-left px-6 py-4 font-medium">Client</th>
                  <th className="text-right px-6 py-4 font-medium">Amount</th>
                  <th className="text-center px-6 py-4 font-medium">Status</th>
                  <th className="text-left px-6 py-4 font-medium">Date</th>
                  <th className="text-right px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                    <td className="px-6 py-4">
                      <Link to={`/invoices/${inv.id}`} className="text-indigo-400 hover:text-indigo-300 font-medium">
                        {inv.invoiceNumber}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-gray-300">{inv.client?.name || '—'}</td>
                    <td className="px-6 py-4 text-right text-gray-300 font-medium">{fmt(inv.total)}</td>
                    <td className="px-6 py-4 text-center"><StatusBadge status={inv.status} /></td>
                    <td className="px-6 py-4 text-gray-400">{new Date(inv.issueDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/invoices/${inv.id}`} className="p-1.5 text-gray-400 hover:text-gray-200 rounded hover:bg-gray-700">
                          <Eye size={16} />
                        </Link>
                        <Link to={`/invoices/${inv.id}/edit`} className="p-1.5 text-gray-400 hover:text-gray-200 rounded hover:bg-gray-700">
                          <Pencil size={16} />
                        </Link>
                        <button
                          onClick={() => { if (confirm('Delete this invoice?')) deleteInvoice.mutate(inv.id); }}
                          className="p-1.5 text-gray-400 hover:text-red-400 rounded hover:bg-gray-700"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {meta && <Pagination page={meta.page} pages={meta.pages} onPageChange={setPage} />}
    </div>
  );
}
