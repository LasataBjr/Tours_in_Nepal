import { useState } from 'react';

export default function InquiryStatusForm({ initialStatus, initialNotes, onSave, updating }) {
  const [status, setStatus] = useState(initialStatus || 'new');
  const [adminNotes, setAdminNotes] = useState(initialNotes || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ status, admin_notes: adminNotes });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Update Lead Status & Notes</h3>
      
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-blue focus:outline-none"
        >
          <option value="new">New</option>
          <option value="processing">Processing</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Internal Admin Notes</label>
        <textarea
          value={adminNotes}
          onChange={(e) => setAdminNotes(e.target.value)}
          rows={4}
          placeholder="Add follow-up details, quotes sent, or specific requirements..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-blue focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={updating}
        className="w-full rounded-xl bg-primary-btn py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-btn-hover disabled:opacity-50 transition"
      >
        {updating ? 'Saving Changes...' : 'Save Updates'}
      </button>
    </form>
  );
}