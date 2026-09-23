import React from 'react';

export default function ContactInformation({ customFields }) {
  const getField = (key, fallback) => customFields?.[key] || fallback;

  return (
    <div className="bg-white rounded-xl shadow-md p-6 lg:p-8 space-y-6">
      <h3 className="text-2xl font-bold text-gray-900">{getField('office_name', 'Kathmandu Office')}</h3>
      <p className="text-gray-600 text-sm">
        {getField('contact_hero_subtitle', "Questions about a trek? We're based in Kathmandu and happy to help plan your trip.")}
      </p>

      <div className="space-y-4 text-sm text-gray-700">
        <div className="flex items-start space-x-3">
          <span className="font-semibold w-24">Address:</span>
          <span className="flex-1">{getField('office_address', 'Thamel, Kathmandu, Nepal')}</span>
        </div>
        <div className="flex items-start space-x-3">
          <span className="font-semibold w-24">Email:</span>
          <a href={`mailto:${getField('office_email', 'info@toursinnepal.com')}`} className="text-primary hover:underline flex-1">
            {getField('office_email', 'info@toursinnepal.com')}
          </a>
        </div>
        <div className="flex items-start space-x-3">
          <span className="font-semibold w-24">Phone:</span>
          <a href={`tel:${getField('office_phone', '+977 98XX-XXXXXX')}`} className="text-primary hover:underline flex-1">
            {getField('office_phone', '+977 98XX-XXXXXX')}
          </a>
        </div>
        <div className="flex items-start space-x-3">
          <span className="font-semibold w-24">WhatsApp:</span>
          <span className="flex-1">{getField('whatsapp_number', '+977 98XX-XXXXXX')}</span>
        </div>
      </div>
    </div>
  );
}