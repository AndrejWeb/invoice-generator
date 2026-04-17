import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Pencil, Send, Download, Trash2, CreditCard } from 'lucide-react';
import { useInvoice, useDeleteInvoice, useSendInvoice, useRecordPayment, useInvoicePayments, downloadInvoicePdf } from '@/hooks/useInvoices';
import { useAuth } from '@/hooks/useAuth';
import InvoicePreview from '@/components/invoice/InvoicePreview';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { isAxiosError } from 'axios';

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: invoice, isLoading } = useInvoice(id);
  const { data: payments } = useInvoicePayments(id);
  const deleteInvoice = useDeleteInvoice();
  const sendInvoice = useSendInvoice();
  const recordPayment = useRecordPayment();
  const currency = user?.currency || 'USD';

  const [paymentModal, setPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentErrors, setPaymentErrors] = useState<string[]>([]);
  const [downloading, setDownloading] = useState(false);

  const fmt = (v: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(v);

  if (isLoading) return <LoadingSpinner />;
  if (!invoice) return <div className="text-center text-gray-400 py-12">Invoice not found</div>;

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this invoice?')) {
      await deleteInvoice.mutateAsync(invoice.id);
      navigate('/invoices');
    }
  };

  const handleSend = async () => {
    await sendInvoice.mutateAsync(invoice.id);
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadInvoicePdf(invoice.id);
    } finally {
      setDownloading(false);
    }
  };

  const closePaymentModal = () => {
    setPaymentModal(false);
    setPaymentErrors([]);
  };

  const openPaymentModal = () => {
    setPaymentErrors([]);
    setPaymentModal(true);
  };

  const normalizeErrors = (err: unknown): string[] => {
    if (isAxiosError(err)) {
      const data = err.response?.data as { message?: string; errors?: string[] } | undefined;
      const apiErrors = Array.isArray(data?.errors) ? data.errors : [];
      const fallback = data?.message ? [data.message] : [];
      const messages = [...apiErrors, ...fallback].filter(Boolean);
      return [...new Set(messages)];
    }
    if (err instanceof Error && err.message) return [err.message];
    return ['Failed to record payment. Please review the form and try again.'];
  };

  const errorFor = (test: (msg: string) => boolean) => {
    const message = paymentErrors.find(test);
    return message || '';
  };

  const handleRecordPayment = async () => {
    setPaymentErrors([]);
    if (!paymentAmount) {
      setPaymentErrors(['Amount is required']);
      return;
    }
    try {
      await recordPayment.mutateAsync({
        invoiceId: invoice.id,
        data: {
          amount: parseFloat(paymentAmount),
          paymentMethod,
          paymentDate: new Date().toISOString(),
          reference: paymentRef,
        },
      });
      closePaymentModal();
      setPaymentAmount('');
      setPaymentMethod('');
      setPaymentRef('');
    } catch (err: unknown) {
      setPaymentErrors(normalizeErrors(err));
    }
  };

  const paymentsList = Array.isArray(payments) ? payments : [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/invoices')} className="text-gray-400 hover:text-gray-200">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold text-gray-50">{invoice.invoiceNumber}</h1>
        </div>

        <div className="flex items-center gap-2">
          {invoice.status === 'draft' && (
            <Button variant="secondary" onClick={handleSend} loading={sendInvoice.isPending}>
              <Send size={16} /> Send
            </Button>
          )}
          {(invoice.status === 'sent' || invoice.status === 'overdue') && (
            <Button variant="secondary" onClick={openPaymentModal}>
              <CreditCard size={16} /> Record Payment
            </Button>
          )}
          <Link to={`/invoices/${invoice.id}/edit`}>
            <Button variant="secondary"><Pencil size={16} /> Edit</Button>
          </Link>
          <Button variant="secondary" onClick={handleDownload} loading={downloading}>
            <Download size={16} /> PDF
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            <Trash2 size={16} /> Delete
          </Button>
        </div>
      </div>

      <InvoicePreview invoice={invoice} currency={currency} />

      {/* Payment History */}
      {paymentsList.length > 0 && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h3 className="text-lg font-semibold text-gray-50 mb-4">Payment History</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-500 border-b border-gray-700">
                <th className="text-left py-3 font-medium">Date</th>
                <th className="text-left py-3 font-medium">Method</th>
                <th className="text-left py-3 font-medium">Reference</th>
                <th className="text-right py-3 font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {paymentsList.map((p) => (
                <tr key={p.id} className="border-b border-gray-800/50">
                  <td className="py-3 text-gray-300">{new Date(p.paymentDate).toLocaleDateString()}</td>
                  <td className="py-3 text-gray-300 capitalize">{p.paymentMethod || '—'}</td>
                  <td className="py-3 text-gray-400">{p.reference || '—'}</td>
                  <td className="py-3 text-right text-green-400 font-medium">{fmt(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Payment Modal */}
      <Modal open={paymentModal} onClose={closePaymentModal} title="Record Payment">
        <div className="space-y-4">
          {paymentErrors.length > 0 && (
            <div className="rounded-lg border border-red-800 bg-red-900/20 p-3 text-sm text-red-300">
              <p className="font-medium text-red-200 mb-1">Please fix the following:</p>
              <ul className="list-disc list-inside space-y-1">
                {paymentErrors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </div>
          )}
          <Input
            label="Amount"
            type="number"
            step="0.01"
            value={paymentAmount}
            onChange={(e) => setPaymentAmount(e.target.value)}
            placeholder="0.00"
            error={errorFor((msg) => msg.toLowerCase().includes('amount'))}
          />
          <Select
            label="Payment Method"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            error={errorFor((msg) => msg.toLowerCase().includes('payment method'))}
            options={[
              { value: '', label: 'Select payment method' },
              { value: 'cash', label: 'Cash' },
              { value: 'bank_transfer', label: 'Bank Transfer' },
              { value: 'credit_card', label: 'Credit Card' },
              { value: 'paypal', label: 'PayPal' },
              { value: 'check', label: 'Check' },
              { value: 'other', label: 'Other' },
            ]}
          />
          <Input
            label="Reference"
            value={paymentRef}
            onChange={(e) => setPaymentRef(e.target.value)}
            placeholder="Transaction reference"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={closePaymentModal}>Cancel</Button>
            <Button onClick={() => void handleRecordPayment()} loading={recordPayment.isPending}>
              Record Payment
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
