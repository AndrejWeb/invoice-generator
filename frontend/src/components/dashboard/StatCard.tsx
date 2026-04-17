import type { ReactNode } from 'react';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  color?: string;
}

export default function StatCard({ icon, label, value, color = 'text-indigo-400' }: StatCardProps) {
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-lg bg-gray-800 ${color}`}>{icon}</div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-50">{value}</p>
        </div>
      </div>
    </div>
  );
}
