export default function DashboardStatCard({
  title,
  value,
  icon: Icon,
  change,
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        {Icon && (
          <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
            <Icon size={20} />
          </div>
        )}
      </div>

      <p className="mt-4 text-2xl font-bold text-gray-900">
        {value}
      </p>

      {change && (
        <p className="mt-1 text-xs text-gray-500">
          {change}
        </p>
      )}
    </div>
  );
}