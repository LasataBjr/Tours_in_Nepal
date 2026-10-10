import { useEffect, useState } from 'react';
import { FiSave } from 'react-icons/fi';
import api from '../../../../../api/axios';
import { ENDPOINTS } from '../../../../../api/endpoints';
import Loading from '../../../../../components/feedback/Loading';
import ErrorMessage from '../../../../../components/feedback/ErrorMessage';

export default function SettingsEdit() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const response = await api.get(ENDPOINTS.ADMIN.SETTINGS);
        setSettings(response.data.data || {});
      } catch (err) {
        console.error('Failed to load settings:', err);
        setMessage({ type: 'error', text: 'Could not load system settings.' });
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    try {
      setSubmitting(true);
      const response = await api.put(ENDPOINTS.ADMIN.SETTINGS, { settings });
      setMessage({ type: 'success', text: response.data.message || 'Settings updated successfully!' });
    } catch (err) {
      console.error('Failed to update settings:', err);
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update settings.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="py-32 text-center"><Loading message="Loading system settings..." size="lg" /></div>;

  const inputClass = "w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-8 pb-16">
      <div className="flex items-center justify-between border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">System Settings</h1>
          <p className="text-sm text-slate-500">Configure global platform details, contact info, and social channels.</p>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
        >
          <FiSave className="h-4 w-4" />
          {submitting ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {message.text && (
        <div className={`rounded-xl border p-4 text-xs font-semibold ${message.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-800'}`}>
          {message.text}
        </div>
      )}

      {/* General Configuration */}
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">General Settings</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Site Title</label>
            <input type="text" value={settings.site_title || ''} onChange={(e) => handleChange('site_title', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Currency Symbol</label>
            <input type="text" value={settings.currency_symbol || ''} onChange={(e) => handleChange('currency_symbol', e.target.value)} className={inputClass} />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Site Tagline</label>
          <input type="text" value={settings.site_tagline || ''} onChange={(e) => handleChange('site_tagline', e.target.value)} className={inputClass} />
        </div>
      </div>

      {/* Contact Information */}
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">Contact Information</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Company Name</label>
            <input type="text" value={settings.company_name || ''} onChange={(e) => handleChange('company_name', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Contact Email</label>
            <input type="email" value={settings.contact_email || ''} onChange={(e) => handleChange('contact_email', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Contact Phone</label>
            <input type="text" value={settings.contact_phone || ''} onChange={(e) => handleChange('contact_phone', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Office Address</label>
            <input type="text" value={settings.office_address || ''} onChange={(e) => handleChange('office_address', e.target.value)} className={inputClass} />
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">Social Media Links</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Facebook URL</label>
            <input type="url" value={settings.facebook_url || ''} onChange={(e) => handleChange('facebook_url', e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Instagram URL</label>
            <input type="url" value={settings.instagram_url || ''} onChange={(e) => handleChange('instagram_url', e.target.value)} className={inputClass} />
          </div>
        </div>
      </div>
    </form>
  );
}