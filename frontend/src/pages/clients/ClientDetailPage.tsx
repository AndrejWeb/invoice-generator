import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Mail, Phone, Building, MapPin } from 'lucide-react';
import { useClient, useDeleteClient } from '@/hooks/useClients';
import { useClientInvoices } from '@/hooks/useInvoices';
import { useAuth } from '@/hooks/useAuth';
import StatusBadge from '@/components/invoice/StatusBadge';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: client, isLoading } = useClient(id);
  const { data: invoicesData } = useClientInvoices(id);
  const deleteClient = useDeleteClient();
  const currency = user?.currency || 'USD';

  const fmt = (v: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(v);

  if (isLoading) return <LoadingSpinner />;
  if (!client) return <div className="text-center text-gray-400 py-12">Client not found</div>;

  const invoices = Array.isArray(invoicesData) ? invoicesData : (invoicesData?.data ?? []);

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this client?')) {
      await deleteClient.mutateAsync(client.id);
      navigate('/clients');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/clients')} className="text-gray-400 hover:text-gray-200">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-2xl font-bold text-gray-50">{client.name}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link to={`/clients/${client.id}/edit`}>
            <Button variant="secondary"><Pencil size={16} /> Edit</Button>
          </Link>
          <Button variant="danger" onClick={handleDelete}>
            <Trash2 size={16} /> Delete
          </Button>
        </div>
      </div>

      {/* Client Info */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            {client.company && (
              <div className="flex items-center gap-3 text-gray-300">
                <Building size={16} className="text-gray-500" />
                {client.company}
              </div>
            )}
            <div className="flex items-center gap-3 text-gray-300">
              <Mail size={16} className="text-gray-500" />
              {client.email}
            </div>
            {client.phone && (
              <div className="flex items-center gap-3 text-gray-300">
                <Phone size={16} className="text-gray-500" />
                {client.phone}
              </div>
            )}
          </div>
          {client.address && (
            <div className="flex gap-3 text-gray-300">
              <MapPin size={16} className="text-gray-500 mt-0.5" />
              <div>
                {client.address.street && <p>{client.address.street}</p>}
                <p>
                  {[client.address.city, client.address.state, client.address.zip]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                {client.address.country && <p>{client.address.country}</p>}
              </div>
            </div>
          )}
        </div>
        {client.notes && (
          <div className="mt-4 pt-4 border-t border-gray-800">
            <p className="text-sm text-gray-400">{client.notes}</p>
          </div>
        )}
      </div>

      {/* Client Invoices */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-50">Invoices</h3>
          <Link to={`/invoices/new?clientId=${client.id}`}>
            <Button size="sm">New Invoice</Button>
          </Link>
        </div>
        {invoices.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No invoices for this client yet</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-500 border-b border-gray-700">
                <th className="text-left py-3 font-medium">Invoice #</th>
                <th className="text-right py-3 font-medium">Amount</th>
                <th className="text-center py-3 font-medium">Status</th>
                <th className="text-left py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                  <td className="py-3">
                    <Link to={`/invoices/${inv.id}`} className="text-indigo-400 hover:text-indigo-300">
                      {inv.invoiceNumber}
                    </Link>
                  </td>
                  <td className="py-3 text-right text-gray-300">{fmt(inv.total)}</td>
                  <td className="py-3 text-center"><StatusBadge status={inv.status} /></td>
                  <td className="py-3 text-gray-400">{new Date(inv.issueDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
