import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const currencies = [
  { value: 'USD', label: 'USD — US Dollar' },
  { value: 'EUR', label: 'EUR — Euro' },
  { value: 'GBP', label: 'GBP — British Pound' },
  { value: 'CAD', label: 'CAD — Canadian Dollar' },
  { value: 'AUD', label: 'AUD — Australian Dollar' },
  { value: 'JPY', label: 'JPY — Japanese Yen' },
  { value: 'INR', label: 'INR — Indian Rupee' },
];

export default function SettingsPage() {
  const { user, loading, updateUser } = useAuth();
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  const [companyName, setCompanyName] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [companyCity, setCompanyCity] = useState('');
  const [companyState, setCompanyState] = useState('');
  const [companyZip, setCompanyZip] = useState('');
  const [companyCountry, setCompanyCountry] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [taxId, setTaxId] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [invoicePrefix, setInvoicePrefix] = useState('INV-');

  useEffect(() => {
    if (user) {
      setCompanyName(user.company?.name || '');
      setCompanyAddress(user.company?.address || '');
      setCompanyCity(user.company?.city || '');
      setCompanyState(user.company?.state || '');
      setCompanyZip(user.company?.zip || '');
      setCompanyCountry(user.company?.country || '');
      setCompanyPhone(user.company?.phone || '');
      setCompanyEmail(user.company?.email || '');
      setCompanyWebsite(user.company?.website || '');
      setTaxId(user.taxId || '');
      setCurrency(user.currency || 'USD');
      setInvoicePrefix(user.invoicePrefix || 'INV-');
    }
  }, [user]);

  if (loading) return <LoadingSpinner />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    try {
      await updateUser({
        company: {
          name: companyName,
          address: companyAddress,
          city: companyCity,
          state: companyState,
          zip: companyZip,
          country: companyCountry,
          phone: companyPhone,
          email: companyEmail,
          website: companyWebsite,
          logo: user?.company?.logo || '',
        },
        taxId,
        currency,
        invoicePrefix,
      });
      setSuccess('Settings saved successfully');
      setTimeout(() => setSuccess(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-50">Settings</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {success && (
          <div className="p-3 rounded-lg bg-green-900/30 border border-green-800 text-green-400 text-sm">
            {success}
          </div>
        )}

        {/* Company Info */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-50">Company Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Company Name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
            <Input label="Email" value={companyEmail} onChange={(e) => setCompanyEmail(e.target.value)} />
            <Input label="Phone" value={companyPhone} onChange={(e) => setCompanyPhone(e.target.value)} />
            <Input label="Website" value={companyWebsite} onChange={(e) => setCompanyWebsite(e.target.value)} />
            <div className="md:col-span-2">
              <Input label="Address" value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} />
            </div>
            <Input label="City" value={companyCity} onChange={(e) => setCompanyCity(e.target.value)} />
            <Input label="State" value={companyState} onChange={(e) => setCompanyState(e.target.value)} />
            <Input label="ZIP Code" value={companyZip} onChange={(e) => setCompanyZip(e.target.value)} />
            <Input label="Country" value={companyCountry} onChange={(e) => setCompanyCountry(e.target.value)} />
            <Input label="Tax ID" value={taxId} onChange={(e) => setTaxId(e.target.value)} />
          </div>
        </div>

        {/* Invoice Preferences */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-50">Invoice Preferences</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Invoice Prefix" value={invoicePrefix} onChange={(e) => setInvoicePrefix(e.target.value)} placeholder="INV-" />
            <Select label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)} options={currencies} />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" loading={saving}>Save Settings</Button>
        </div>
      </form>
    </div>
  );
}
