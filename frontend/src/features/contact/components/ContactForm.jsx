import { useContactForm } from '../hooks/useContactForm';

export default function ContactForm() {
  const { formData, loading, successMessage, errors, handleChange, submitForm } = useContactForm();

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 lg:p-8">
      <h3 className="mb-6 text-lg font-semibold text-deep-navy">Send us a message</h3>

      {successMessage && (
        <div className="mb-6 rounded-lg border border-brand-blue/30 bg-light-accent p-4 text-sm text-deep-navy">
          {successMessage}
        </div>
      )}

      {errors.general && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {errors.general}
        </div>
      )}

      <form onSubmit={submitForm} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Full name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
              placeholder="John Doe"
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name[0]}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Email address *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
              placeholder="john@example.com"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email[0]}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Phone number</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
              placeholder="+977 ..."
            />
            {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone[0]}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">Inquiry type</label>
            <select
              name="inquiry_type"
              value={formData.inquiry_type}
              onChange={handleChange}
              className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
            >
              <option value="general">General Inquiry</option>
              <option value="trekking">Trekking & Tours</option>
              <option value="custom">Custom Itinerary</option>
              <option value="booking">Existing Booking</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-text-secondary">Subject *</label>
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            required
            className="w-full rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
            placeholder="How can we help you?"
          />
          {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject[0]}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-text-secondary">Message *</label>
          <textarea
            name="message"
            rows="4"
            value={formData.message}
            onChange={handleChange}
            required
            className="w-full resize-none rounded-lg border border-border bg-page-bg px-3 py-2 text-sm text-deep-navy outline-none transition focus:border-brand-blue"
            placeholder="Tell us about your trip plans, dates, or questions..."
          />
          {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message[0]}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-primary-btn py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-btn-hover disabled:opacity-50"
        >
          {loading ? 'Sending message...' : 'Send message'}
        </button>
      </form>
    </div>
  );
}