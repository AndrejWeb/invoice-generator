import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/api/client';
import type { Invoice, Payment, ApiResponse, InvoiceStatus } from '@/types';

export function useInvoices(page = 1, status?: InvoiceStatus, search = '') {
  return useQuery({
    queryKey: ['invoices', page, status, search],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (status) params.set('status', status);
      if (search) params.set('search', search);
      const res = await api.get<ApiResponse<Invoice[]>>(`/invoices?${params}`);
      return res.data;
    },
  });
}

export function useInvoice(id: string | undefined) {
  return useQuery({
    queryKey: ['invoice', id],
    queryFn: async () => {
      const res = await api.get<Invoice>(`/invoices/${id}`);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useClientInvoices(clientId: string | undefined) {
  return useQuery({
    queryKey: ['invoices', 'client', clientId],
    queryFn: async () => {
      const res = await api.get<ApiResponse<Invoice[]>>(`/invoices?clientId=${clientId}`);
      return res.data;
    },
    enabled: !!clientId,
  });
}

export function useCreateInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<Invoice>) => {
      const res = await api.post<Invoice>('/invoices', data);
      return res.data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['invoices'] }),
  });
}

export function useUpdateInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Invoice> }) => {
      const res = await api.put<Invoice>(`/invoices/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoices'] });
      qc.invalidateQueries({ queryKey: ['invoice'] });
    },
  });
}

export function useDeleteInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/invoices/${id}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['invoices'] }),
  });
}

export function useSendInvoice() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.put<Invoice>(`/invoices/${id}/status`, { status: 'sent' });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoices'] });
      qc.invalidateQueries({ queryKey: ['invoice'] });
    },
  });
}

export function useRecordPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ invoiceId, data }: { invoiceId: string; data: Partial<Payment> }) => {
      const res = await api.post<Payment>(`/invoices/${invoiceId}/payments`, data);
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoices'] });
      qc.invalidateQueries({ queryKey: ['invoice'] });
      qc.invalidateQueries({ queryKey: ['payments'] });
    },
  });
}

export function useInvoicePayments(invoiceId: string | undefined) {
  return useQuery({
    queryKey: ['payments', invoiceId],
    queryFn: async () => {
      const res = await api.get<Payment[]>(`/invoices/${invoiceId}/payments`);
      return res.data;
    },
    enabled: !!invoiceId,
  });
}

export function downloadInvoicePdf(id: string) {
  return api.get(`/invoices/${id}/pdf`, { responseType: 'blob' }).then((res) => {
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `invoice-${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  });
}
