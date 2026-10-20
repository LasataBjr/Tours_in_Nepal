const STATUSES = ["new", "read", "replied", "closed"];

export default function ContactInquiryFilters({
    search,
    status,
    onSearchChange,
    onStatusChange,
}) {
    return (
        <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
            <div>
                <label
                    htmlFor="contact-search"
                    className="mb-1 block text-sm font-medium text-slate-700"
                >
                    Search
                </label>

                <input
                    id="contact-search"
                    type="search"
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Name, email, or subject..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500"
                />
            </div>

            <div>
                <label
                    htmlFor="contact-status-filter"
                    className="mb-1 block text-sm font-medium text-slate-700"
                >
                    Status
                </label>

                <select
                    id="contact-status-filter"
                    value={status}
                    onChange={(event) => onStatusChange(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500"
                >
                    <option value="">All statuses</option>

                    {STATUSES.map((item) => (
                        <option key={item} value={item}>
                            {item.charAt(0).toUpperCase() + item.slice(1)}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}