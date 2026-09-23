import React from 'react';
import { usePage } from '../../features/pages/hooks/usePage';
import PageHero from '../../features/pages/components/PageHero';
import ContactForm from '../../features/contact/components/ContactForm';
import ContactInformation from '../../features/contact/components/ContactInformation';
import ContactHours from '../../features/contact/components/ContactHours';
import ContactMap from '../../features/contact/components/ContactMap';

export default function ContactPage() {
  const { page, loading, error } = usePage('contact-us');

  if (loading) {
    return <div className="py-20 text-center text-gray-500">Loading contact page...</div>;
  }

  if (error) {
    return <div className="py-20 text-center text-red-500">Failed to load contact information.</div>;
  }

  const customFields = page?.custom_fields || {};

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHero 
        title={page?.title || 'Contact Us'} 
        subtitle={customFields.contact_hero_subtitle || page?.meta_description} 
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div className="space-y-8">
            <ContactInformation customFields={customFields} />
            <ContactHours customFields={customFields} />
          </div>
          <div>
            <ContactForm />
          </div>
        </div>

        <ContactMap customFields={customFields} />
      </div>
    </div>
  );
}