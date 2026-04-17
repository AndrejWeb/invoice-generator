import { DollarSign, FileText, Clock, AlertTriangle } from 'lucide-react';
import { useDashboard } from '@/hooks/useDashboard';
import { useAuth } from '@/hooks/useAuth';
import StatCard from '@/components/dashboard/StatCard';
import RevenueChart from '@/components/dashboard/RevenueChart';
import RecentInvoices from '@/components/dashboard/RecentInvoices';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading } = useDashboard();
  const currency = user?.currency || 'USD';

  const fmt = (v: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(v);

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-50">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<DollarSign size={24} />}
          label="Total Revenue"
          value={fmt(data?.totalRevenue ?? 0)}
          color="text-green-400"
        />
        <StatCard
          icon={<Clock size={24} />}
          label="Outstanding"
          value={fmt(data?.totalOutstanding ?? 0)}
          color="text-blue-400"
        />
        <StatCard
          icon={<AlertTriangle size={24} />}
          label="Overdue"
          value={fmt(data?.totalOverdue ?? 0)}
          color="text-red-400"
        />
        <StatCard
          icon={<FileText size={24} />}
          label="Total Invoices"
          value={String(data?.invoiceCount ?? 0)}
          color="text-indigo-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueChart data={data?.monthlyRevenue ?? []} currency={currency} />
        </div>
        <div>
          <RecentInvoices invoices={data?.recentInvoices ?? []} currency={currency} />
        </div>
      </div>
    </div>
  );
}
