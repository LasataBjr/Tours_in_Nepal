import Container from '../../../components/common/Container';
import Loading from '../../../components/feedback/Loading';
import ErrorMessage from '../../../components/feedback/ErrorMessage';
import { usePage } from '../../../features/pages/hooks/usePage';
import PageHero from '../../../features/pages/components/PageHero';
import { useDestinations } from '../../../features/destinations/hooks/useDestinations';
import DestinationGrid from '../../../features/destinations/components/DestinationGrid';

export default function DestinationIndex() {
  const { pageData, loading: pageLoading, error: pageError } = usePage('destinations');
  const { destinations, loading: destinationsLoading, error: destinationsError } = useDestinations();

  if (pageLoading) {
    return (
      <div className="py-32 text-center">
        <Loading message="Loading destination page..." size="lg" />
      </div>
    );
  }

  const fields = pageData?.custom_fields || {};
  const media = pageData?.media || {};
  const fallbackBanner = {
    url: 'http://127.0.0.1:8000/storage/pages/destination-hero.jpg',
    alt_text: 'Explore destinations in Nepal'
  };
  // Use the database banner if it exists, otherwise fall back to the default
  const activeBanner = media.banner || fallbackBanner;

  return (
    <main className="min-h-screen bg-page-bg">
      <PageHero
        title={pageData?.title || 'Explore Destinations'}
        subtitle={fields.destinations_hero_subtitle || 'Choose your dream region in the Himalayas and discover unforgettable adventures waiting for you.'}
        banner={activeBanner}
      />

      <Container className="py-12">
        {destinationsLoading && (
          <div className="py-20 text-center">
            <Loading message="Loading destinations..." size="lg" />
          </div>
        )}

        {destinationsError && <ErrorMessage message={destinationsError} />}

        {!destinationsLoading && !destinationsError && (
          <DestinationGrid destinations={destinations} />
        )}
      </Container>
    </main>
  );
}