import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Container from '../../components/common/Container';
import Loading from '../../components/feedback/Loading';
import PackageCard from '../../features/packages/components/PackageCard';
import DestinationCard from '../../features/destinations/components/DestinationCard';
import BlogCard from '../../features/blogs/components/BlogCard';
import { usePackages } from '../../features/packages/hooks/usePackages';
import { useDestinations } from '../../features/destinations/hooks/useDestinations';
import { useBlogs } from '../../features/blogs/hooks/useBlogs';
import { useOffers } from '../../features/offers/hooks/useOffers';

// NOTE: PackageController@index has no `featured` filter param yet — only
// search/difficulty/category. This calls it with featured:true assuming
// that param gets added; until then it'll be ignored server-side and just
// return the default listing. Add `if ($request->boolean('featured')) ...`
// to the index() query to make this real.
export default function Home() {
  const navigate = useNavigate();
  const [searchDestination, setSearchDestination] = useState('');

  const { packages: featuredPackages, loading: loadingPackages } = usePackages({
    featured: true,
    per_page: 3,
  });
  const { destinations, loading: loadingDestinations } = useDestinations({ per_page: 6 });
  const { posts, loading: loadingPosts } = useBlogs({ per_page: 3 });
  const { offers, loading: loadingOffers } = useOffers();

  function handleSearch(e) {
    e.preventDefault();
    const query = searchDestination ? `?search=${encodeURIComponent(searchDestination)}` : '';
    navigate(`/packages${query}`);
  }

  function formatDiscount(offer) {
    return offer.discount_type === 'percentage'
      ? `${offer.discount_value}% off`
      : `$${offer.discount_value} off`;
  }

  return (
    <main className="min-h-screen bg-page-bg">
      {/* Hero + search */}
      <section className="relative bg-primary-btn pb-16 pt-20 md:pb-24 md:pt-28">
        <Container className="text-center">
          <h1 className="mx-auto mb-3 max-w-2xl text-3xl font-bold text-white md:text-5xl">
            Walk among the highest peaks on earth
          </h1>
          <p className="mx-auto mb-10 max-w-xl text-sm text-white/85 md:text-base">
            Small-group treks across Nepal, guided by locals since 1998
          </p>
        </Container>

        <Container>
          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-2xl flex-col gap-3 rounded-2xl bg-surface p-4 shadow-lg sm:flex-row sm:items-center"
          >
            <input
              type="text"
              value={searchDestination}
              onChange={(e) => setSearchDestination(e.target.value)}
              placeholder="Search treks, e.g. Everest Base Camp"
              className="flex-1 rounded-lg border border-border px-3 py-2 text-sm text-deep-navy outline-none focus:border-brand-blue"
            />
            <button
              type="submit"
              className="rounded-lg bg-primary-btn px-6 py-2 text-sm font-semibold text-white transition hover:bg-btn-hover"
            >
              Search
            </button>
          </form>
        </Container>
      </section>

      {/* Featured packages */}
      <section className="py-16">
        <Container>
          <div className="mb-6 flex items-baseline justify-between">
            <h2 className="text-2xl font-bold text-deep-navy">Featured treks</h2>
            <Link to="/packages" className="text-sm font-medium text-brand-blue hover:underline">
              View all →
            </Link>
          </div>
          {loadingPackages ? (
            <Loading message="Loading featured treks..." />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredPackages?.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* Popular destinations */}
      <section className="py-16">
        <Container>
          <h2 className="mb-6 text-2xl font-bold text-deep-navy">Popular destinations</h2>
          {loadingDestinations ? (
            <Loading message="Loading destinations..." />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {destinations?.map((d) => (
                <DestinationCard key={d.id} destination={d} />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* Why choose us — stats bar. These figures aren't backed by a model
          yet (no "about"/"site_settings" table exists in what's been shared).
          Hardcoded here as an accepted exception, same as the frontend spec
          allows for slow-changing business facts — revisit if they need to
          be admin-editable later. */}
      <section className="bg-deep-navy py-12">
        <Container>
          <div className="grid grid-cols-2 gap-6 text-center md:grid-cols-4">
            <div>
              <p className="text-2xl font-bold text-white md:text-3xl">28+</p>
              <p className="mt-1 text-xs text-white/70">Years in business</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white md:text-3xl">4,200+</p>
              <p className="mt-1 text-xs text-white/70">Treks completed</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white md:text-3xl">100%</p>
              <p className="mt-1 text-xs text-white/70">Licensed guides</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-white md:text-3xl">4.9★</p>
              <p className="mt-1 text-xs text-white/70">Average rating</p>
            </div>
          </div>
        </Container>
      </section>

      {/* Current offers — generic (no package-level linking) until
          OfferController@index adds packages to its eager-load, per earlier flag */}
      {!loadingOffers && offers.length > 0 && (
        <section className="py-16">
          <Container>
            <h2 className="mb-6 text-2xl font-bold text-deep-navy">Current offers</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className="rounded-2xl border border-brand-blue/30 bg-light-accent p-5"
                >
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-brand-blue">
                    {formatDiscount(offer)}
                  </p>
                  <p className="text-sm font-semibold text-deep-navy">{offer.name}</p>
                  <Link
                    to="/packages"
                    className="mt-3 inline-block text-xs font-medium text-brand-blue hover:underline"
                  >
                    Browse eligible treks →
                  </Link>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Blog */}
      <section className="py-16">
        <Container>
          <div className="mb-6 flex items-baseline justify-between">
            <h2 className="text-2xl font-bold text-deep-navy">From the blog</h2>
            <Link to="/blog" className="text-sm font-medium text-brand-blue hover:underline">
              View all →
            </Link>
          </div>
          {loadingPosts ? (
            <Loading message="Loading articles..." />
          ) : (
            <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {posts?.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* Final CTA */}
      <section className="bg-primary-btn py-14 text-center">
        <Container>
          <h2 className="mb-2 text-xl font-bold text-white md:text-2xl">
            Can't find the right trip?
          </h2>
          <p className="mx-auto mb-6 max-w-md text-sm text-white/85">
            Tell us what you're looking for and we'll build a custom itinerary just for you.
          </p>
          <Link
            to="/custom-trip"
            className="inline-block rounded-xl bg-white px-6 py-3 text-sm font-semibold text-primary-btn transition hover:bg-light-accent"
          >
            Request a custom trip
          </Link>
        </Container>
      </section>
    </main>
  );
}