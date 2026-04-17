import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useClient, useCreateClient, useUpdateClient } from '@/hooks/useClients';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function ClientFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { data: client, isLoading } = useClient(id);
  const createClient = useCreateClient();
  const updateClient = useUpdateClient();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [country, setCountry] = useState('');
  const [taxId, setTaxId] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (client && isEdit) {
      setName(client.name || '');
      setEmail(client.email || '');
      setPhone(client.phone || '');
      setCompany(client.company || '');
      setStreet(client.address?.street || '');
      setCity(client.address?.city || '');
      setState(client.address?.state || '');
      setZip(client.address?.zip || '');
      setCountry(client.address?.country || '');
      setTaxId(client.taxId || '');
      setNotes(client.notes || '');
    }
  }, [client, isEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name,
      email,
      phone,
      company,
      address: { street, city, state, zip, country },
      taxId,
      notes,
    };

    if (isEdit && id) {
      await updateClient.mutateAsync({ id, data: payload });
    } else {
      await createClient.mutateAsync(payload);
    }
    navigate('/clients');
  };

  if (isEdit && isLoading) return <LoadingSpinner />;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-200">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-gray-50">
          {isEdit ? 'Edit Client' : 'New Client'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input label="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input label="Company" value={company} onChange={(e) => setCompany(e.target.value)} />
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-300 mb-3">Address</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Input label="Street" value={street} onChange={(e) => setStreet(e.target.value)} />
            </div>
            <Input label="City" value={city} onChange={(e) => setCity(e.target.value)} />
            <Input label="State" value={state} onChange={(e) => setState(e.target.value)} />
            <Input label="ZIP Code" value={zip} onChange={(e) => setZip(e.target.value)} />
            <Input label="Country" value={country} onChange={(e) => setCountry(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Tax ID" value={taxId} onChange={(e) => setTaxId(e.target.value)} />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-2 text-gray-50 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-800">
          <Button variant="secondary" type="button" onClick={() => navigate('/clients')}>
            Cancel
          </Button>
          <Button type="submit" loading={createClient.isPending || updateClient.isPending}>
            {isEdit ? 'Update Client' : 'Create Client'}
          </Button>
        </div>
      </form>
    </div>
  );
}
