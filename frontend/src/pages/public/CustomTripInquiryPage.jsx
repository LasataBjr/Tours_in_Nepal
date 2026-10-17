import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiCompass } from 'react-icons/fi';
import Container from '../../components/common/Container';
import Loading from '../../components/feedback/Loading';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import PageHero from '../../features/pages/components/PageHero';
import { usePage } from '../../features/pages/hooks/usePage';
import { getPublicPackages } from '../../features/custom-inquiry/services/publicPackageService';
import { useCustomTripInquiry } from '../../features/custom-inquiry/hooks/useCustomTripInquiry';

import CustomerInformation from '../../features/custom-inquiry/components/CustomerInformation';
import TripDetails from '../../features/custom-inquiry/components/TripDetails';
import BudgetDetails from '../../features/custom-inquiry/components/BudgetDetails';
import InquiryMessage from '../../features/custom-inquiry/components/InquiryMessage';

import BannerImage from '../../assets/images/rara_lake_trek.jpg';

export default function CustomTripInquiryPage() {
  const [searchParams] = useSearchParams();
  const preselectedPackageId = searchParams.get('package_id');

  const { pageData, loading: pageLoading } = usePage('custom-trip');
  const { submitInquiry, loading: submitting, error: submitError, successData } = useCustomTripInquiry();

  const [packages, setPackages] = useState([]);
  const [packagesLoading, setPackagesLoading] = useState(true);
  const [packagesError, setPackagesError] = useState('');
  
  // State to hold field-specific validation errors from Laravel 422 responses
  const [validationErrors, setValidationErrors] = useState({});

  const [form, setForm] = useState({
    customer: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      country: '',
    },
    inquiry: {
      package_id: preselectedPackageId || null,
      travel_date: '',
      flexible_date: true,
      traveller_count: '',
      budget: '',
      budget_currency: 'USD',
      message: '',
    },
  });

  // Fetch public packages for the optional package selector dropdown
  useEffect(() => {
    let cancelled = false;

    async function fetchPackages() {
      try {
        setPackagesLoading(true);
        setPackagesError('');

        const result = await getPublicPackages();

        const packageList = Array.isArray(result)
          ? result
          : Array.isArray(result?.data)
          ? result.data
          : [];

        if (!cancelled) {
          setPackages(packageList);
        }
      } catch (error) {
        console.error('Failed to load packages for inquiry form:', error);

        if (!cancelled) {
          setPackagesError('Packages could not be loaded. You can still plan a trip from scratch.');
        }
      } finally {
        if (!cancelled) {
          setPackagesLoading(false);
        }
      }
    }

    fetchPackages();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (packagesLoading) {
      return;
    }

    const matchingPackage = packages.find(
      (pkg) => String(pkg.id) === String(preselectedPackageId)
    );

    setForm((prev) => ({
      ...prev,
      inquiry: {
        ...prev.inquiry,
        package_id: matchingPackage ? String(matchingPackage.id) : null,
      },
    }));
  }, [packages, packagesLoading, preselectedPackageId]);
  
  const handleCustomerChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      customer: { ...prev.customer, [name]: value },
    }));
    // Clear error for this field if user edits it
    if (validationErrors[`customer.${name}`]) {
      setValidationErrors((prev) => ({ ...prev, [`customer.${name}`]: null }));
    }
  };

  const handleInquiryChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      inquiry: {
        ...prev.inquiry,
        [name]: name === 'package_id' ? (value ? parseInt(value, 10) : null) : value,
      },
    }));
    // Clear error for this field if user edits it
    if (validationErrors[`inquiry.${name}`]) {
      setValidationErrors((prev) => ({ ...prev, [`inquiry.${name}`]: null }));
    }
  };

  const handleFlexibleToggle = (isFlexible) => {
    setForm((prev) => ({
      ...prev,
      inquiry: { ...prev.inquiry, flexible_date: isFlexible },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationErrors({}); // Clear previous validation errors

    try {
      await submitInquiry({
        customer: form.customer,
        inquiry: {
          ...form.inquiry,
          package_id: form.inquiry.package_id ? parseInt(form.inquiry.package_id, 10) : null,
          traveller_count: parseInt(form.inquiry.traveller_count, 10) || 1,
          budget: form.inquiry.budget ? parseFloat(form.inquiry.budget) : null,
        },
      });
    } catch (err) {
      console.error('Submission failed', err);
      // Capture Laravel 422 validation errors
      if (err.response?.data?.errors) {
        setValidationErrors(err.response.data.errors);
      }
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
  
  const activeBanner = {
    url: BannerImage,
    alt_text: 'Rara Lake Trekking and Custom Trips'
  };

  const confirmationData = successData?.data ?? successData;
  const referenceId = confirmationData?.inquiry_id ?? confirmationData?.id;
  const confirmationEmail = confirmationData?.customer_email || form.customer.email;

  return (
    <main className="min-h-screen bg-page-bg pb-20">
      <PageHero
        title={pageData?.title || 'Plan a custom trip'}
        subtitle={fields.subtitle || 'Tell us what you have in mind and our local team will get in touch'}
        banner={activeBanner}
      />

      <Container className="mt-10 max-w-3xl">
        {successData ? (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-50/50 p-8 text-center shadow-xs">
            <h2 className="mb-2 text-xl font-bold text-slate-900">
              Request received successfully!
            </h2>

            <p className="mb-2 text-sm text-slate-600">
              Your custom trip request has been submitted. Reference ID:{' '}
              <span className="font-mono font-semibold text-emerald-700">
                {referenceId != null ? `#${referenceId}` : 'Unavailable'}
              </span>
            </p>

            <p className="text-xs text-slate-500">
              Our local travel expert will contact you via email at{' '}
              <span className="font-medium text-slate-700">{confirmationEmail}</span> shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {submitError && !Object.keys(validationErrors).length && (
              <ErrorMessage message={submitError} />
            )}

            {/* Optional existing package selector */}
            <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
              <div className="flex items-center gap-2">
                <FiCompass className="h-4 w-4 text-brand-blue" />
                <label
                  htmlFor="package_id"
                  className="text-xs font-bold uppercase tracking-wider text-slate-800"
                >
                  Base on an existing tour package{' '}
                  <span className="font-normal lowercase text-slate-400">(optional)</span>
                </label>
              </div>

              <p className="text-xs leading-relaxed text-slate-500">
                Choose a package if you want to customize an existing route, or leave it blank to design your journey entirely from scratch.
              </p>

              <select
                id="package_id"
                name="package_id"
                value={form.inquiry.package_id ?? ''}
                onChange={handleInquiryChange}
                disabled={packagesLoading}
                className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3 py-2 text-sm text-slate-800 transition-colors focus:border-brand-blue focus:bg-white focus:outline-none disabled:cursor-wait disabled:opacity-70"
              >
                <option value="">Plan completely from scratch (No specific package)</option>
                {packages.map((pkg) => (
                  <option key={pkg.id} value={String(pkg.id)}>
                    {pkg.title || pkg.name || `Package #${pkg.id}`}
                  </option>
                ))}
              </select>

              {validationErrors['inquiry.package_id'] && (
                <p className="text-xs text-rose-600 font-medium">{validationErrors['inquiry.package_id'][0]}</p>
              )}

              {packagesLoading && <p className="text-xs text-slate-500">Loading packages...</p>}
              {packagesError && <p className="text-xs text-amber-700">{packagesError}</p>}
            </div>

            <CustomerInformation customer={form.customer} onChange={handleCustomerChange} />
            {/* Display Customer Field Errors if any */}
            {(validationErrors['customer.first_name'] || validationErrors['customer.email'] || validationErrors['customer.phone']) && (
              <div className="rounded-xl bg-rose-50 p-3 border border-rose-200 text-xs text-rose-700 space-y-1">
                {validationErrors['customer.first_name'] && <p>• {validationErrors['customer.first_name'][0]}</p>}
                {validationErrors['customer.email'] && <p>• {validationErrors['customer.email'][0]}</p>}
                {validationErrors['customer.phone'] && <p>• {validationErrors['customer.phone'][0]}</p>}
              </div>
            )}

            <TripDetails
              inquiry={form.inquiry}
              onChange={handleInquiryChange}
              onFlexibleToggle={handleFlexibleToggle}
            />
            {/* Display Travel Date or Traveller Count Errors */}
            {(validationErrors['inquiry.travel_date'] || validationErrors['inquiry.traveller_count']) && (
              <div className="rounded-xl bg-rose-50 p-3 border border-rose-200 text-xs text-rose-700 space-y-1">
                {validationErrors['inquiry.travel_date'] && <p>• {validationErrors['inquiry.travel_date'][0]}</p>}
                {validationErrors['inquiry.traveller_count'] && <p>• {validationErrors['inquiry.traveller_count'][0]}</p>}
              </div>
            )}

            <BudgetDetails inquiry={form.inquiry} onChange={handleInquiryChange} />
            <InquiryMessage message={form.inquiry.message} onChange={handleInquiryChange} />
            {validationErrors['inquiry.message'] && (
              <p className="text-xs text-rose-600 font-medium">{validationErrors['inquiry.message'][0]}</p>
            )}

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-primary-btn py-3 text-sm font-semibold text-white shadow-xs transition-all hover:bg-btn-hover active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? 'Sending request...' : 'Send my custom trip request'}
              </button>
            </div>
          </form>
        )}
      </Container>
    </main>
  );
}