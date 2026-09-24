function PhoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.362 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0122 16.92z" strokeLinejoin="round" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M2 6l10 7 10-7" strokeLinejoin="round" />
    </svg>
  );
}
function PinIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function InfoCard({ icon, label, value, href }) {
  const content = (
    <div className="flex h-full flex-col items-center rounded-xl border border-border bg-surface p-5 text-center transition hover:border-brand-blue/40 hover:shadow-xs">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-primary-btn text-white">
        {icon}
      </div>
      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-text-secondary">{label}</p>
      <p className="text-sm font-medium text-deep-navy">{value}</p>
    </div>
  );

  return href ? (
    <a href={href} className="block h-full">
      {content}
    </a>
  ) : (
    content
  );
}

export default function ContactInformation({ customFields = {} }) {
  const phone = customFields.office_phone || '+977 98XX-XXXXXX';
  const email = customFields.office_email || 'info@toursinnepal.com';
  const address = customFields.office_address || 'Thamel, Kathmandu, Nepal';

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <InfoCard icon={<PhoneIcon />} label="Call or WhatsApp" value={phone} href={`tel:${phone}`} />
      <InfoCard icon={<MailIcon />} label="Email us" value={email} href={`mailto:${email}`} />
      <InfoCard icon={<PinIcon />} label="Visit our office" value={address} />
    </div>
  );
}