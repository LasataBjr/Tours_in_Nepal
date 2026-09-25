export default function InquiryMessage({ message, onChange }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-brand-blue">
        Additional Information
      </h3>
      <label className="mb-1 block text-xs font-medium text-text-secondary">Tell us about your trip</label>
      <textarea
        name="message"
        rows="4"
        value={message}
        onChange={onChange}
        className="w-full resize-none rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
        placeholder="Places you'd like to visit, special occasions, accessibility needs, anything else..."
      />
    </div>
  );
}