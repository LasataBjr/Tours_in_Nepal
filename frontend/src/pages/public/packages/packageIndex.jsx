import { useSearchParams } from 'react-router-dom';
import { usePackages } from "../../../features/packages/hooks/usePackages";
import PackageGrid from "../../../features/packages/components/PackageGrid";
import PackageFilters from "../../../features/packages/components/PackageFilter";
import Loading from "../../../components/feedback/Loading";
import ErrorMessage from "../../../components/feedback/ErrorMessage";
import Container from "../../../components/common/Container";

export default function PackageIndex() {
    const [searchParams] = useSearchParams();
    // Pass the query parameters object directly to your custom hook
    const { packages, loading, error, refetch } = usePackages(Object.fromEntries(searchParams));

    return (
        <main className="min-h-screen bg-page-bg py-12">
            <Container>
                {/* Page Header */}
                <div className="mb-8">
                    <h1 className="mb-2 text-3xl font-bold tracking-tight text-deep-navy">
                        Explore Himalayan Packages
                    </h1>
                    <p className="max-w-2xl text-sm text-text-secondary md:text-base">
                        Discover breathtaking trekking routes, cultural expeditions, and custom adventure packages curated for your journey through Nepal.
                    </p>
                </div>

                {/* Search & Filters Bar */}
                <PackageFilters />

                {/* State Management */}
                {loading && (
                    <div className="py-20">
                        <Loading message="Loading travel packages..." size="lg" />
                    </div>
                )}

                {error && (
                    <div className="py-12">
                        <ErrorMessage 
                            message={error} 
                            onRetry={refetch} 
                        />
                    </div>
                )}

                {!loading && !error && (
                    packages?.length > 0 ? (
                        <PackageGrid packages={packages} />
                    ) : (
                        <div className="rounded-2xl border border-border bg-surface py-16 text-center">
                            <p className="text-sm text-text-secondary">No packages found matching your criteria.</p>
                        </div>
                    )
                )}
            </Container>
        </main>
    );
}