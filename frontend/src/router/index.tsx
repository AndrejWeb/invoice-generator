import { createBrowserRouter } from 'react-router-dom';
import AuthLayout from '@/components/layout/AuthLayout';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import DashboardPage from '@/pages/DashboardPage';
import InvoiceListPage from '@/pages/invoices/InvoiceListPage';
import InvoiceFormPage from '@/pages/invoices/InvoiceFormPage';
import InvoiceDetailPage from '@/pages/invoices/InvoiceDetailPage';
import ClientListPage from '@/pages/clients/ClientListPage';
import ClientFormPage from '@/pages/clients/ClientFormPage';
import ClientDetailPage from '@/pages/clients/ClientDetailPage';
import SettingsPage from '@/pages/SettingsPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <AuthLayout />,
    children: [
      { path: '/', element: <DashboardPage /> },
      { path: '/invoices', element: <InvoiceListPage /> },
      { path: '/invoices/new', element: <InvoiceFormPage /> },
      { path: '/invoices/:id', element: <InvoiceDetailPage /> },
      { path: '/invoices/:id/edit', element: <InvoiceFormPage /> },
      { path: '/clients', element: <ClientListPage /> },
      { path: '/clients/new', element: <ClientFormPage /> },
      { path: '/clients/:id', element: <ClientDetailPage /> },
      { path: '/clients/:id/edit', element: <ClientFormPage /> },
      { path: '/settings', element: <SettingsPage /> },
    ],
  },
]);
