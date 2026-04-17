import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useInvoice, useCreateInvoice, useUpdateInvoice } from '@/hooks/useInvoices';
import { useClients } from '@/hooks/useClients';
import { useAuth } from '@/hooks/useAuth';
import InvoiceLineItems from '@/components/invoice/InvoiceLineItems';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import type { InvoiceItem } from '@/types';
import { isAxiosError } from 'axios';

const defaultItem: InvoiceItem = { description: '', quantity: 1, unitPrice: 0, taxRate: 0, amount: 0 };

export default function InvoiceFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = !!id;
  const { data: invoice, isLoading: loadingInvoice } = useInvoice(id);
  const { data: clientsData } = useClients(1, '');
  const createInvoice = useCreateInvoice();
  const updateInvoice = useUpdateInvoice();

  const [clientId, setClientId] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([{ ...defaultItem }]);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState(0);
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('');
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const currency = user?.currency || 'USD';

  useEffect(() => {
    if (!dueDate && issueDate) {
      const d = new Date(issueDate);
      d.setDate(d.getDate() + 30);
      setDueDate(d.toISOString().split('T')[0]);
    }
  }, [issueDate, dueDate]);

  useEffect(() => {
    if (invoice && isEdit) {
      setClientId(invoice.clientId || '');
      setIssueDate(invoice.issueDate?.split('T')[0] || '');
      setDueDate(invoice.dueDate?.split('T')[0] || '');
      setItems(invoice.items?.length ? invoice.items : [{ ...defaultItem }]);
      setDiscountType(invoice.discount?.type || 'percentage');
      setDiscountValue(invoice.discount?.value || 0);
      setNotes(invoice.notes || '');
      setTerms(invoice.terms || '');
    }
  }, [invoice, isEdit]);

  const clients = useMemo(() => {
    const raw = clientsData;
    if (Array.isArray(raw)) return raw;
    if (raw?.data) return raw.data;
    return [];
  }, [clientsData]);

  const clientOptions = [
    { value: '', label: 'Select a client' },
    ...clients.map((c) => ({ value: c.id, label: c.name })),
  ];

  const subtotal = items.reduce((s, item) => s + item.amount, 0);
  const taxTotal = items.reduce((s, item) => s + item.amount * (item.taxRate / 100), 0);
  const discountAmount = discountType === 'percentage' ? subtotal * (discountValue / 100) : discountValue;
  const total = subtotal + taxTotal - discountAmount;

  const errorFor = (test: (msg: string) => boolean) => {
    const message = formErrors.find(test);
    return message || '';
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
    return ['Failed to save invoice. Please review the form and try again.'];
  };

  const handleSubmit = async (status: 'draft' | 'sent') => {
    setFormErrors([]);
    const payload = {
      clientId,
      status,
      issueDate,
      dueDate,
      items,
      subtotal,
      taxTotal,
      discount: { type: discountType, value: discountValue },
      total,
      notes,
      terms,
      currency,
    };

    try {
      if (isEdit && id) {
        await updateInvoice.mutateAsync({ id, data: payload });
      } else {
        await createInvoice.mutateAsync(payload);
      }
      navigate('/invoices');
    } catch (err: unknown) {
      setFormErrors(normalizeErrors(err));
    }
  };

  if (isEdit && loadingInvoice) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-200">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-gray-50">
          {isEdit ? 'Edit Invoice' : 'New Invoice'}
        </h1>
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-6">
        {formErrors.length > 0 && (
          <div className="rounded-lg border border-red-800 bg-red-900/20 p-3 text-sm text-red-300">
            <p className="font-medium text-red-200 mb-1">Please fix the highlighted fields:</p>
            <ul className="list-disc list-inside space-y-1">
              {formErrors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Client"
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            options={clientOptions}
            error={errorFor((msg) => msg.includes('Client ID'))}
          />
          <Input
            label="Issue Date"
            type="date"
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
            error={errorFor((msg) => msg.toLowerCase().includes('issue date'))}
          />
          <Input
            label="Due Date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            error={errorFor((msg) => msg.toLowerCase().includes('due date'))}
          />
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-300 mb-3">Line Items</h3>
          <InvoiceLineItems
            items={items}
            onChange={setItems}
            currency={currency}
            validationErrors={formErrors}
          />
          {errorFor((msg) => msg.includes('At least one item is required')) && (
            <p className="mt-2 text-sm text-red-400">
              {errorFor((msg) => msg.includes('At least one item is required'))}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Select
            label="Discount Type"
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'fixed')}
            options={[
              { value: 'percentage', label: 'Percentage (%)' },
              { value: 'fixed', label: 'Fixed Amount' },
            ]}
          />
          <Input
            label="Discount Value"
            type="number"
            min="0"
            step="0.01"
            value={discountValue}
            onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
            error={errorFor((msg) => msg.includes('Discount value'))}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-gray-50 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Notes for the client..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Terms</label>
            <textarea
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-gray-50 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Payment terms..."
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-800">
          <Button variant="secondary" onClick={() => navigate('/invoices')}>
            Cancel
          </Button>
          <Button
            variant="secondary"
            loading={createInvoice.isPending || updateInvoice.isPending}
            onClick={() => void handleSubmit('draft')}
          >
            Save as Draft
          </Button>
          <Button
            loading={createInvoice.isPending || updateInvoice.isPending}
            onClick={() => void handleSubmit('sent')}
          >
            {isEdit ? 'Update & Send' : 'Create & Send'}
          </Button>
        </div>
      </div>
    </div>
  );
}
