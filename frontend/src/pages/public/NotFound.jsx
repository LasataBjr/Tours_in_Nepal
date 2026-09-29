import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-page-bg px-4 text-center">
      {/* Simple mountain mark, echoing the favicon, instead of a generic icon */}
      <svg 
        viewBox="0 0 100 100" 
        className="mb-6 w-32 h-32 drop-shadow-md"
      >
        <polygon points="50,85 95,85 72,33" fill="#4984FF" />
        <polygon points="6,85 70,85 37,15" fill="#2E5FCC" />
      </svg>

      <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-brand-blue">
        404 error
      </p>
      <h1 className="mb-3 text-4xl font-bold text-deep-navy md:text-5xl">
        Trail not found
      </h1>
      <p className="mb-8 max-w-md text-sm leading-relaxed text-text-secondary">
        Looks like this page wandered off the path. It may have been moved, renamed, or never
        existed in the first place.
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          to="/"
          className="rounded-xl bg-primary-btn px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-btn-hover"
        >
          Back to home
        </Link>
        <Link
          to="/packages"
          className="rounded-xl border border-border px-6 py-3 text-sm font-semibold text-deep-navy transition hover:border-brand-blue hover:text-brand-blue"
        >
          Browse treks
        </Link>
      </div>
    </main>
  );
}