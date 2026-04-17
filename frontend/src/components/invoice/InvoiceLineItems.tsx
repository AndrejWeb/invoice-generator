import { Plus, Trash2 } from 'lucide-react';
import Button from '@/components/ui/Button';
import type { InvoiceItem } from '@/types';

interface InvoiceLineItemsProps {
  items: InvoiceItem[];
  onChange: (items: InvoiceItem[]) => void;
  currency?: string;
  validationErrors?: string[];
}

const emptyItem: InvoiceItem = { description: '', quantity: 1, unitPrice: 0, taxRate: 0, amount: 0 };

export default function InvoiceLineItems({
  items,
  onChange,
  currency = 'USD',
  validationErrors = [],
}: InvoiceLineItemsProps) {
  const fmt = (v: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(v);
  const hasDescriptionError = validationErrors.includes('Item description is required');
  const hasQuantityError = validationErrors.includes('Item quantity must be a number');
  const hasUnitPriceError = validationErrors.includes('Item unit price must be a number');
  const hasTaxRateError = validationErrors.includes('Tax rate must be a number');

  const updateItem = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const updated = items.map((item, i) => {
      if (i !== index) return item;
      const newItem = { ...item, [field]: value };
      newItem.amount = newItem.quantity * newItem.unitPrice;
      return newItem;
    });
    onChange(updated);
  };

  const addItem = () => onChange([...items, { ...emptyItem }]);

  const removeItem = (index: number) => {
    if (items.length <= 1) return;
    onChange(items.filter((_, i) => i !== index));
  };

  const subtotal = items.reduce((s, item) => s + item.amount, 0);
  const taxTotal = items.reduce((s, item) => s + item.amount * (item.taxRate / 100), 0);

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-500 border-b border-gray-700">
              <th className="text-left py-2 font-medium w-2/5">Description</th>
              <th className="text-right py-2 font-medium w-20">Qty</th>
              <th className="text-right py-2 font-medium w-28">Unit Price</th>
              <th className="text-right py-2 font-medium w-20">Tax %</th>
              <th className="text-right py-2 font-medium w-28">Amount</th>
              <th className="w-10" />
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i} className="border-b border-gray-800/50">
                <td className="py-2 pr-2">
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => updateItem(i, 'description', e.target.value)}
                    placeholder="Item description"
                    className={`w-full bg-gray-800 border rounded px-2 py-1.5 text-gray-50 placeholder:text-gray-500 focus:outline-none focus:ring-1 ${
                      hasDescriptionError
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-gray-700 focus:ring-indigo-500'
                    }`}
                  />
                </td>
                <td className="py-2 pr-2">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(i, 'quantity', parseFloat(e.target.value) || 0)}
                    className={`w-full bg-gray-800 border rounded px-2 py-1.5 text-right text-gray-50 focus:outline-none focus:ring-1 ${
                      hasQuantityError
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-gray-700 focus:ring-indigo-500'
                    }`}
                  />
                </td>
                <td className="py-2 pr-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(i, 'unitPrice', parseFloat(e.target.value) || 0)}
                    className={`w-full bg-gray-800 border rounded px-2 py-1.5 text-right text-gray-50 focus:outline-none focus:ring-1 ${
                      hasUnitPriceError
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-gray-700 focus:ring-indigo-500'
                    }`}
                  />
                </td>
                <td className="py-2 pr-2">
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={item.taxRate}
                    onChange={(e) => updateItem(i, 'taxRate', parseFloat(e.target.value) || 0)}
                    className={`w-full bg-gray-800 border rounded px-2 py-1.5 text-right text-gray-50 focus:outline-none focus:ring-1 ${
                      hasTaxRateError
                        ? 'border-red-500 focus:ring-red-500'
                        : 'border-gray-700 focus:ring-indigo-500'
                    }`}
                  />
                </td>
                <td className="py-2 pr-2 text-right text-gray-300 whitespace-nowrap">
                  {fmt(item.amount)}
                </td>
                <td className="py-2">
                  <button
                    onClick={() => removeItem(i)}
                    className="p-1 text-gray-500 hover:text-red-400 disabled:opacity-30"
                    disabled={items.length <= 1}
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Button variant="ghost" size="sm" onClick={addItem} className="mt-2">
        <Plus size={16} /> Add Item
      </Button>

      <div className="mt-4 flex justify-end">
        <div className="w-64 space-y-2 text-sm">
          <div className="flex justify-between text-gray-400">
            <span>Subtotal</span>
            <span className="text-gray-300">{fmt(subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-400">
            <span>Tax</span>
            <span className="text-gray-300">{fmt(taxTotal)}</span>
          </div>
          <div className="flex justify-between text-gray-50 font-semibold border-t border-gray-700 pt-2">
            <span>Total</span>
            <span>{fmt(subtotal + taxTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
