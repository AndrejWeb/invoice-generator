import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye, Pencil, Trash2, Users } from 'lucide-react';
import { useClients, useDeleteClient } from '@/hooks/useClients';
import Button from '@/components/ui/Button';
import SearchBar from '@/components/ui/SearchBar';
import Pagination from '@/components/ui/Pagination';
import EmptyState from '@/components/ui/EmptyState';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function ClientListPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const { data, isLoading } = useClients(page, search);
  const deleteClient = useDeleteClient();

  const clients = Array.isArray(data) ? data : (data?.data ?? []);
  const meta = Array.isArray(data) ? undefined : data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-50">Clients</h1>
        <Link to="/clients/new">
          <Button><Plus size={18} /> New Client</Button>
        </Link>
      </div>

      <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search clients..." />

      {isLoading ? (
        <LoadingSpinner />
      ) : clients.length === 0 ? (
        <EmptyState
          icon={<Users size={48} />}
          title="No clients found"
          description="Add your first client to start creating invoices"
          action={<Link to="/clients/new"><Button>Add Client</Button></Link>}
        />
      ) : (
        <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-500 border-b border-gray-800">
                  <th className="text-left px-6 py-4 font-medium">Name</th>
                  <th className="text-left px-6 py-4 font-medium">Company</th>
                  <th className="text-left px-6 py-4 font-medium">Email</th>
                  <th className="text-left px-6 py-4 font-medium">Phone</th>
                  <th className="text-right px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr key={client.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                    <td className="px-6 py-4">
                      <Link to={`/clients/${client.id}`} className="text-indigo-400 hover:text-indigo-300 font-medium">
                        {client.name}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-gray-300">{client.company || '—'}</td>
                    <td className="px-6 py-4 text-gray-400">{client.email}</td>
                    <td className="px-6 py-4 text-gray-400">{client.phone || '—'}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/clients/${client.id}`} className="p-1.5 text-gray-400 hover:text-gray-200 rounded hover:bg-gray-700">
                          <Eye size={16} />
                        </Link>
                        <Link to={`/clients/${client.id}/edit`} className="p-1.5 text-gray-400 hover:text-gray-200 rounded hover:bg-gray-700">
                          <Pencil size={16} />
                        </Link>
                        <button
                          onClick={() => { if (confirm('Delete this client?')) deleteClient.mutate(client.id); }}
                          className="p-1.5 text-gray-400 hover:text-red-400 rounded hover:bg-gray-700"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {meta && <Pagination page={meta.page} pages={meta.pages} onPageChange={setPage} />}
    </div>
  );
}
