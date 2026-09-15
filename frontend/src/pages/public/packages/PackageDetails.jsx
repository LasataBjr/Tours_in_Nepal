import { useParams, Link } from "react-router-dom";
import { usePackage } from "../../../features/packages/hooks/usePackage";
import Loading from "../../../components/feedback/Loading";
import ErrorMessage from "../../../components/feedback/ErrorMessage";
import Container from "../../../components/common/Container";

export default function PackageDetails() {
    const { slug } = useParams();
    const { package: pkg, loading, error, refetch } = usePackage(slug);

    if (loading) {
        return (
            <div className="min-h-screen bg-page-bg py-24">
                <Loading message="Loading package adventure..." size="lg" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-page-bg py-24">
                <Container>
                    <ErrorMessage message={error} onRetry={refetch} />
                </Container>
            </div>
        );
    }

    if (!pkg) return null;

    const coverImage = pkg.media?.cover?.url;

    return (
        <main className="min-h-screen bg-page-bg pb-20 pt-8">
            <Container>
                {/* Navigation Breadcrumb / Back Link */}
                <div className="mb-6">
                    <Link
                        to="/packages"
                        className="inline-flex items-center gap-2 text-xs font-medium text-text-secondary transition-colors hover:text-brand-blue"
                    >
                        ← Back to All Packages
                    </Link>
                </div>

                {/* Package Header Section */}
                <div className="mb-8">
                    {pkg.category?.name && (
                        <span className="mb-3 inline-block rounded-md bg-light-accent px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-btn">
                            {pkg.category.name}
                        </span>
                    )}
                    <h1 className="mb-3 text-3xl font-bold tracking-tight text-deep-navy md:text-4xl">
                        {pkg.title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-text-secondary">
                        <span>
                            <strong>Duration:</strong> {pkg.duration_days} Days / {pkg.duration_nights} Nights
                        </span>
                        <span>•</span>
                        <span className="capitalize">
                            <strong>Difficulty:</strong> {pkg.difficulty || "Moderate"}
                        </span>
                        <span>•</span>
                        <span>
                            <strong>Group Type:</strong> {pkg.group_type || "Group & Private"}
                        </span>
                    </div>
                </div>

                {/* Cover Image & Quick Summary Layout */}
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    {/* Left Column: Media & Description & Itinerary */}
                    <div className="space-y-8 lg:col-span-2">
                        {/* Cover Image */}
                        {coverImage ? (
                            <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-light-accent shadow-xs">
                                <img
                                    src={coverImage}
                                    alt={pkg.media?.cover?.alt_text || pkg.title}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        ) : (
                            <div className="flex h-72 items-center justify-center rounded-2xl bg-light-accent">
                                <span className="text-text-secondary">No cover image available</span>
                            </div>
                        )}

                        {/* Full Description */}
                        <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs md:p-8">
                            <h2 className="mb-4 text-xl font-bold text-deep-navy">
                                Adventure Overview
                            </h2>
                            <p className="whitespace-pre-line leading-relaxed text-text-secondary">
                                {pkg.description || pkg.short_description}
                            </p>
                        </div>

                        {/* Itinerary Timeline */}
                        {pkg.itineraries && pkg.itineraries.length > 0 && (
                            <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs md:p-8">
                                <h2 className="mb-6 text-xl font-bold text-deep-navy">
                                    Day-by-Day Itinerary
                                </h2>
                                <div className="space-y-6 border-l-2 border-light-accent pl-4 md:pl-6">
                                    {pkg.itineraries.map((day) => (
                                        <div key={day.id} className="relative">
                                            {/* Timeline dot */}
                                            <span className="absolute -left-[21.5px] md:-left-[31.5px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-blue ring-4 ring-page-bg" />
                                            
                                            <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-brand-blue">
                                                Day {day.day_number}
                                            </div>
                                            <h3 className="mb-2 text-base font-semibold text-deep-navy">
                                                {day.title}
                                            </h3>
                                            <p className="text-sm leading-relaxed text-text-secondary">
                                                {day.description}
                                            </p>
                                            {day.accommodation && (
                                                <div className="mt-2 text-xs text-text-secondary">
                                                    <strong>Stay:</strong> {day.accommodation}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Pricing & Booking Sidebar */}
                    <div className="space-y-6">
                        <div className="sticky top-6 rounded-2xl border border-border bg-surface p-6 shadow-md">
                            <div className="mb-4 border-b border-border pb-4">
                                <span className="text-xs text-text-secondary">Starting from</span>
                                <div className="text-3xl font-bold text-deep-navy">
                                    {new Intl.NumberFormat('en-US', {
                                        style: 'currency',
                                        currency: 'USD',
                                        maximumFractionDigits: 0,
                                    }).format(pkg.starting_price)}
                                </div>
                            </div>

                            {/* Pricing Tiers Table */}
                            {pkg.pricings && pkg.pricings.length > 0 && (
                                <div className="mb-6">
                                    <h3 className="mb-3 text-sm font-semibold text-deep-navy">
                                        Group Pricing Tiers
                                    </h3>
                                    <div className="space-y-2">
                                        {pkg.pricings.map((price) => (
                                            <div key={price.id} className="flex justify-between rounded-lg bg-light-accent px-3 py-2 text-xs">
                                                <span className="text-text-secondary capitalize">
                                                    {price.min_travellers} {price.max_travellers ? `- ${price.max_travellers}` : '+'} Travellers ({price.traveller_type})
                                                </span>
                                                <span className="font-semibold text-deep-navy">
                                                    ${price.price_per_person}/pp
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Active Offers Banner */}
                            {pkg.offers && pkg.offers.length > 0 && (
                                <div className="mb-6 rounded-xl border border-brand-blue/30 bg-light-accent p-4">
                                    <h4 className="mb-1 text-xs font-bold text-deep-navy">Special Offers Active!</h4>
                                    {pkg.offers.map(offer => (
                                        <p key={offer.id} className="text-xs text-brand-blue font-medium">
                                            • {offer.name} ({offer.code})
                                        </p>
                                    ))}
                                </div>
                            )}

                            {/* Action Button */}
                            <button className="w-full rounded-xl bg-primary-btn py-3 text-center text-sm font-semibold text-white transition hover:bg-btn-hover shadow-xs">
                                Book This Adventure
                            </button>
                        </div>
                    </div>
                </div>
            </Container>
        </main>
    );
}