import React from 'react';

export default function ContactHours({ customFields }) {
  const hours = customFields?.['office_hours'] || 'Sun–Fri: 9:00 AM – 6:00 PM (Saturday: Closed)';

  return (
    <div className="bg-white rounded-xl shadow-md p-6 lg:p-8">
      <h4 className="text-lg font-bold text-gray-900 mb-2">Office Hours</h4>
      <p className="text-gray-600 text-sm whitespace-pre-line">{hours}</p>
    </div>
  );
}