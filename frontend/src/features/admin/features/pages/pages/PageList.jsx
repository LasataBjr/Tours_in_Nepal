import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { pageService } from '../services/pageService';
import Loading from '../../../../../components/feedback/Loading';
import ErrorMessage from '../../../../../components/feedback/ErrorMessage';
import { usePageTitle } from "../../../context/PageTitleContext";

export default function PagesList() {
  usePageTitle('CMS Pages', 'Manage your website\'s static pages and their content');

  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPages = async () => {
      try {
        setLoading(true);
        const data = await pageService.getAllPages();
        setPages(data);
      } catch (err) {
        console.error('Failed to fetch CMS pages:', err);
        setError('Could not load system pages.');
      } finally {
        setLoading(false);
      }
    };

    fetchPages();
  }, []);

  if (loading) {
    return (
      <div className="py-24 text-center">
        <Loading message="Loading CMS pages..." size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl py-12">
        <ErrorMessage message={error} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">CMS Static Pages</h1>
        <p className="text-sm text-slate-500">
          Manage dynamic content, custom fields, and SEO metadata for your core pages.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pages.map((page) => (
          <Link
            key={page.id}
            to={`/admin/pages/${page.id}/edit`}
            className="group block rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-emerald-500 hover:shadow-md"
          >
            <h3 className="text-lg font-semibold text-slate-900 group-hover:text-emerald-600">
              {page.title}
            </h3>
            <p className="mt-1 font-mono text-xs text-slate-400">/{page.slug}</p>

            <div className="mt-4 flex items-center justify-between">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  page.status === 'published'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {page.status}
              </span>
              <span className="text-xs font-semibold text-emerald-600 group-hover:text-emerald-800">
                Edit Page →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}