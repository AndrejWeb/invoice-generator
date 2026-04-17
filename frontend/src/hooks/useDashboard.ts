import { useQuery } from '@tanstack/react-query';
import api from '@/api/client';
import type { DashboardStats } from '@/types';

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const res = await api.get<DashboardStats>('/dashboard/stats');
      return res.data;
    },
  });
}
