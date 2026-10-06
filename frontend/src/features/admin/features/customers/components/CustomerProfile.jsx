import {
    FiUser,
    FiMail,
    FiPhone,
    FiMapPin,
    FiHome,
    FiFileText,
} from "react-icons/fi";

export default function CustomerProfile({ profile }) {
    if (!profile) return null;

    return (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Header */}
            <div className="border-b border-slate-100 px-6 py-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <FiUser className="text-xl" />
                    </div>

                    <div>
                        <h2 className="font-semibold text-slate-800">
                            Customer Profile
                        </h2>

                        <p className="text-sm text-slate-500">
                            Personal and contact information
                        </p>
                    </div>
                </div>
            </div>

            {/* Information */}
            <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
                <InfoItem
                    icon={FiUser}
                    label="Full Name"
                    value={profile.name}
                />

                <InfoItem
                    icon={FiMail}
                    label="Email"
                    value={profile.email}
                />

                <InfoItem
                    icon={FiPhone}
                    label="Phone"
                    value={profile.phone}
                />

                <InfoItem
                    icon={FiMapPin}
                    label="Country"
                    value={profile.country}
                />

                <InfoItem
                    icon={FiHome}
                    label="Address"
                    value={profile.address}
                    fullWidth
                />

                <InfoItem
                    icon={FiFileText}
                    label="Internal Notes"
                    value={profile.notes}
                    fullWidth
                />
            </div>
        </div>
    );
}

function InfoItem({
    icon: Icon,
    label,
    value,
    fullWidth = false,
}) {
    return (
        <div className={fullWidth ? "sm:col-span-2" : ""}>
            <div className="flex gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <Icon className="text-sm" />
                </div>

                <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        {label}
                    </p>

                    <p className="mt-1 break-words text-sm text-slate-700">
                        {value || "Not provided"}
                    </p>
                </div>
            </div>
        </div>
    );
}