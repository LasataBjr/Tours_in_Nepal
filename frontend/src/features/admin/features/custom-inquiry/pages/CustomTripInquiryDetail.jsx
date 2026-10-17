import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { getAdminInquiryById, updateAdminInquiry } from '../services/customTripInquiryService';
import InquiryStatusBadge from '../components/InquiryStatusBadge';
import InquiryStatusForm from '../components/InquiryStatusForm';

export default function CustomTripInquiryDetail() {
  const { id } = useParams();
  const [inquiry, setInquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const res = await getAdminInquiryById(id);
        setInquiry(res.data);
      } catch (err) {
        console.error('Failed to load inquiry record:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleUpdate = async (updatedFields) => {
    try {
      setUpdating(true);
      const res = await updateAdminInquiry(id, updatedFields);
      setInquiry(res.data);
    } catch (err) {
      console.error('Failed to update inquiry status:', err);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading inquiry record...</div>;
  }

  if (!inquiry) {
    return <div className="p-8 text-center text-sm text-rose-500">Inquiry file not found.</div>;
  }

  return (
    <div className="space-y-6 p-6">
      <Link 
        to="/admin/custom-trip-inquiries" 
        className="inline-flex items-center gap-2 text-xs font-semibold text-text-secondary hover:text-deep-navy transition-colors"
      >
        <FiArrowLeft className="h-4 w-4 text-brand-blue" />
        <span>Back to Inquiries List</span>
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Inquiry Record #{inquiry.id}</h1>
          <p className="text-xs text-slate-500">Submitted on {new Date(inquiry.created_at).toLocaleString()}</p>
        </div>
        <InquiryStatusBadge status={inquiry.status} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Customer Details</h3>
            <p className="text-base font-bold text-slate-900">
              {inquiry.customer?.first_name} {inquiry.customer?.last_name}
            </p>
            <p className="text-sm text-slate-600">Email: {inquiry.customer?.email}</p>
            <p className="text-sm text-slate-600">Phone: {inquiry.customer?.phone || 'Not provided'}</p>
            <p className="text-sm text-slate-600">Country: {inquiry.customer?.country || 'Not specified'}</p>
          </div>

          {/* Trip Preferences */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Trip Preferences</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-400 block text-xs">Base Package:</span>
                <span className="font-semibold text-slate-800">{inquiry.package?.title || 'Custom Plan (Scratch)'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Travel Date:</span>
                <span className="font-semibold text-slate-800">
                    {inquiry.travel_date ? inquiry.travel_date.split('T')[0] : 'Flexible Date'}
                    {inquiry.flexible_date && ' (Flexible)'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Traveller Count:</span>
                <span className="font-semibold text-slate-800">{inquiry.traveller_count} Persons</span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Budget:</span>
                <span className="font-semibold text-slate-800">
                  {inquiry.budget ? `${inquiry.budget_currency || 'USD'} ${inquiry.budget}` : 'Flexible / Unspecified'}
                </span>
              </div>
            </div>
          </div>

          {/* Special Message */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Customer Special Requests / Notes</h3>
            <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{inquiry.message || 'No specific notes provided.'}</p>
          </div>
        </div>

        {/* Right Column: Status Form */}
        <div>
          <InquiryStatusForm
            initialStatus={inquiry.status}
            initialNotes={inquiry.admin_notes}
            onSave={handleUpdate}
            updating={updating}
          />
        </div>
      </div>
    </div>
  );
}