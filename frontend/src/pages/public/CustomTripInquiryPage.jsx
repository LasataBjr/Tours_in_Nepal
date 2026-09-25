import { useState } from 'react';
import Container from '../../components/common/Container';
import Loading from '../../components/feedback/Loading';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import PageHero from '../../features/pages/components/PageHero';
import { usePage } from '../../features/pages/hooks/usePage';
import { useCustomTripInquiry } from '../../features/custom-inquiry/hooks/useCustomTripInquiry';

import CustomerInformation from '../../features/custom-inquiry/components/CustomerInformation';
import TripDetails from '../../features/custom-inquiry/components/TripDetails';
import BudgetDetails from '../../features/custom-inquiry/components/BudgetDetails';
import InquiryMessage from '../../features/custom-inquiry/components/InquiryMessage';

export default function CustomTripInquiryPage() {
  const { pageData, loading: pageLoading } = usePage('custom-trip');
  const { submitInquiry, loading: submitting, error: submitError, successData } = useCustomTripInquiry();

  const [form, setForm] = useState({
    customer: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      country: '',
    },
    inquiry: {
      package_id: null,
      travel_date: '',
      flexible_date: true,
      traveller_count: '',
      budget: '',
      budget_currency: 'USD',
      message: '',
    },
  });

  const handleCustomerChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      customer: { ...prev.customer, [name]: value },
    }));
  };

  const handleInquiryChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      inquiry: { ...prev.inquiry, [name]: value },
    }));
  };

  const handleFlexibleToggle = (isFlexible) => {
    setForm((prev) => ({
      ...prev,
      inquiry: { ...prev.inquiry, flexible_date: isFlexible },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await submitInquiry({
        customer: form.customer,
        inquiry: {
          ...form.inquiry,
          traveller_count: parseInt(form.inquiry.traveller_count, 10) || 1,
          budget: form.inquiry.budget ? parseFloat(form.inquiry.budget) : null,
        },
      });
    } catch (err) {
      console.error('Submission failed', err);
    }
  };

  if (pageLoading) {
    return (
      <div className="py-32 text-center">
        <Loading message="Loading page..." size="lg" />
      </div>
    );
  }

  const fields = pageData?.custom_fields || {};
  const media = pageData?.media || {};

  return (
    <main className="min-h-screen bg-page-bg pb-20">
      <PageHero
        title={pageData?.title || 'Plan a custom trip'}
        subtitle={fields.subtitle || 'Tell us what you have in mind and our local team will get in touch.'}
        banner={media.banner}
      />

      <Container className="mt-12 max-w-3xl">
        {successData ? (
          <div className="rounded-2xl border border-brand-blue/30 bg-light-accent p-8 text-center">
            <h2 className="mb-2 text-xl font-bold text-deep-navy">Request received successfully!</h2>
            <p className="mb-3 text-sm text-text-secondary">
              Your custom trip request has been submitted. Reference ID:{' '}
              <span className="font-mono font-semibold text-deep-navy">
                #{successData.inquiry_id || successData.id}
              </span>
            </p>
            <p className="text-xs text-text-secondary">
              Our local travel expert will contact you via email (
              {successData.customer_email || form.customer.email}) shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {submitError && <ErrorMessage message={submitError} />}

            <CustomerInformation customer={form.customer} onChange={handleCustomerChange} />
            <TripDetails
              inquiry={form.inquiry}
              onChange={handleInquiryChange}
              onFlexibleToggle={handleFlexibleToggle}
            />
            <BudgetDetails inquiry={form.inquiry} onChange={handleInquiryChange} />
            <InquiryMessage message={form.inquiry.message} onChange={handleInquiryChange} />

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-primary-btn py-3.5 text-sm font-semibold text-white shadow-xs transition hover:bg-btn-hover disabled:opacity-50"
            >
              {submitting ? 'Sending request...' : 'Send my custom trip request'}
            </button>
          </form>
        )}
      </Container>
    </main>
  );
}