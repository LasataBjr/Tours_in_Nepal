import Container from '../../../components/common/Container';
import Loading from '../../../components/feedback/Loading';
import ErrorMessage from '../../../components/feedback/ErrorMessage';
import { useDestinations } from '../../../features/destinations/hooks/useDestinations';
import DestinationGrid from '../../../features/destinations/components/DestinationGrid';
import PageHero from '../../../features/pages/components/PageHero'; // 1. Import PageHero

export default function DestinationIndex() {
  const { destinations, loading, error } = useDestinations();

  return (
    <main className="min-h-screen bg-page-bg">
      {/* 2. Add PageHero component */}
      <PageHero
        title="Explore Destinations"
        subtitle="Choose your dream region in the Himalayas and discover unforgettable adventures waiting for you."
      />

      <Container className="py-12">
        {loading && (
          <div className="py-20 text-center">
            <Loading message="Loading destinations..." size="lg" />
          </div>
        )}

        {error && <ErrorMessage message={error} />}

        {!loading && !error && (
          <DestinationGrid destinations={destinations} />
        )}
      </Container>
    </main>
  );
}