import Container from '../../../components/common/Container';
import Loading from '../../../components/feedback/Loading';
import ErrorMessage from '../../../components/feedback/ErrorMessage';
import { useDestinations } from '../../../features/destinations/hooks/useDestinations';
import DestinationGrid from '../../../features/destinations/components/DestinationGrid';

export default function DestinationIndex() {
  const { destinations, loading, error } = useDestinations();

  return (
    <main className="min-h-screen bg-page-bg py-12">
      <Container>
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold tracking-tight text-deep-navy">
            Explore Destinations
          </h1>
          <p className="max-w-2xl text-sm text-text-secondary md:text-base">
            Choose your dream region in the Himalayas and discover unforgettable adventures waiting for you.
          </p>
        </div>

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