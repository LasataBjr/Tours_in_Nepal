import React from 'react';
import { useContactForm } from '../hooks/useContactForm';

export default function ContactForm() {
  const { formData, loading, successMessage, errors, handleChange, submitForm } = useContactForm();

  return (
    <div className="bg-white rounded-xl shadow-md p-6 lg:p-8">
      <h3 className="text-2xl font-bold text-gray-900 mb-6">Send Us a Message</h3>

      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
          {successMessage}
        </div>
      )}

      {errors.general && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
          {errors.general}
        </div>
      )}

      <form onSubmit={submitForm} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full rounded-lg border-gray-300 border px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
              placeholder="John Doe"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name[0]}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full rounded-lg border-gray-300 border px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
              placeholder="john@example.com"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email[0]}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full rounded-lg border-gray-300 border px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
              placeholder="+977 ..."
            />
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone[0]}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Inquiry Type</label>
            <select
              name="inquiry_type"
              value={formData.inquiry_type}
              onChange={handleChange}
              className="w-full rounded-lg border-gray-300 border px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none bg-white"
            >
              <option value="general">General Inquiry</option>
              <option value="trekking">Trekking & Tours</option>
              <option value="custom">Custom Itinerary</option>
              <option value="booking">Existing Booking</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            required
            className="w-full rounded-lg border-gray-300 border px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
            placeholder="How can we help you?"
          />
          {errors.subject && <p className="text-red-500 text-xs mt-1">{errors.subject[0]}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
          <textarea
            name="message"
            rows="4"
            value={formData.message}
            onChange={handleChange}
            required
            className="w-full rounded-lg border-gray-300 border px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
            placeholder="Tell us about your trip plans, dates, or questions..."
          ></textarea>
          {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message[0]}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary text-white font-medium py-3 px-4 rounded-lg hover:bg-primary-dark transition duration-200 disabled:opacity-50 text-sm"
        >
          {loading ? 'Sending Message...' : 'Send Message'}
        </button>
      </form>
    </div>
  );
}