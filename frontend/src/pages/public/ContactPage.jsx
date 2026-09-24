import Loading from '../../components/feedback/Loading';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import { usePage } from '../../features/pages/hooks/usePage';
import PageHero from '../../features/pages/components/PageHero';
import ContactForm from '../../features/contact/components/ContactForm';
import ContactInformation from '../../features/contact/components/ContactInformation';
import ContactHours from '../../features/contact/components/ContactHours';
import ContactMap from '../../features/contact/components/ContactMap';

export default function ContactPage() {
  const { pageData, loading, error } = usePage('contact-us');

  if (loading) {
    return (
      <div className="py-32 text-center">
        <Loading message="Loading contact page..." size="lg" />
      </div>
    );
  }

  if (error || !pageData) {
    return (
      <div className="py-20 text-center">
        <ErrorMessage message={error || 'Failed to load contact information.'} />
      </div>
    );
  }

  const fields = pageData.custom_fields || {};
  const media = pageData.media || {};

  return (
    <main className="min-h-screen bg-page-bg">
      <PageHero
        title={pageData.title || 'Contact Us'}
        subtitle={fields.contact_hero_subtitle}
        banner={media.banner}
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Quick info cards row — matches the mockup's top strip */}
        <div className="mb-10">
          <ContactInformation customFields={fields} />
        </div>

        {/* Form + map/hours side by side */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ContactForm />
          <div className="space-y-6">
            <ContactMap customFields={fields} />
            <ContactHours customFields={fields} />
          </div>
        </div>
      </div>
    </main>
  );
}