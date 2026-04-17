import type { InvoiceStatus } from '@/types';

const statusStyles: Record<InvoiceStatus, string> = {
  draft: 'bg-gray-700 text-gray-300',
  sent: 'bg-blue-900/50 text-blue-400',
  paid: 'bg-green-900/50 text-green-400',
  overdue: 'bg-red-900/50 text-red-400',
  cancelled: 'bg-yellow-900/50 text-yellow-400',
};

export default function StatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusStyles[status]}`}>
      {status}
    </span>
  );
}
