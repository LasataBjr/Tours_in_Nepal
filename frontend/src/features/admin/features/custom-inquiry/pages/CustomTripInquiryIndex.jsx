import { useState, useEffect } from 'react';
import { getAdminInquiries } from '../services/customTripInquiryService';
import InquiryTable from '../components/InquiryTable';

export default function CustomTripInquiryIndex() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [meta, setMeta] = useState({});

  const fetchList = async (page = 1) => {
    try {
      setLoading(true);
      const params = { page, search, status: statusFilter };
      const res = await getAdminInquiries(params);
      setInquiries(res.data || []);
      setMeta(res.meta || {});
    } catch (err) {
      console.error('Failed to fetch inquiries list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList(1);
  }, [search, statusFilter]);

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Custom Trip Inquiries</h1>
          <p className="text-xs text-slate-500">Manage and track custom itinerary inquiries submitted by travelers.</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          placeholder="Search by customer name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-72 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-brand-blue focus:outline-none"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-brand-blue focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="new">New</option>
          <option value="processing">Processing</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <InquiryTable inquiries={inquiries} loading={loading} />
    </div>
  );
}