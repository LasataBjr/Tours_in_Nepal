import { Link } from 'react-router-dom';
import InquiryStatusBadge from './InquiryStatusBadge';

export default function InquiryTable({ inquiries, loading }) {
  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading inquiries...</div>;
  }

  if (!inquiries.length) {
    return <div className="p-8 text-center text-sm text-slate-500">No custom trip inquiries found.</div>;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
      <table className="w-full text-left text-sm text-slate-600">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
          <tr>
            <th className="px-6 py-3.5">Ref ID</th>
            <th className="px-6 py-3.5">Customer</th>
            <th className="px-6 py-3.5">Base Package</th>
            <th className="px-6 py-3.5">Travel Date</th>
            <th className="px-6 py-3.5">Status</th>
            <th className="px-6 py-3.5">Created</th>
            <th className="px-6 py-3.5 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {inquiries.map((item) => (
            <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
              <td className="px-6 py-4 font-mono text-xs font-bold text-slate-900">#{item.id}</td>
              <td className="px-6 py-4">
                <div className="font-semibold text-slate-800">{item.customer?.name || 'N/A'}</div>
                <div className="text-xs text-slate-400">{item.customer?.email}</div>
              </td>
              <td className="px-6 py-4 text-xs font-medium text-slate-700">
                {item.base_package ? item.base_package.title : '✨ Scratch / Custom'}
              </td>
              <td className="px-6 py-4 text-xs text-slate-600">
                {item.travel_date ? item.travel_date.split('T')[0] : 'Flexible'}
              </td>
              <td className="px-6 py-4">
                <InquiryStatusBadge status={item.status} />
              </td>
              <td className="px-6 py-4 text-xs text-slate-400">
                {new Date(item.created_at).toLocaleDateString()}
              </td>
              <td className="px-6 py-4 text-right">
                <Link
                  to={`/admin/custom-trip-inquiries/${item.id}`}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition"
                >
                  View Details
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}