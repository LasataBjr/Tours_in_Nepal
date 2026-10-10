import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiSave, FiArrowLeft, FiPlus, FiTrash2 } from 'react-icons/fi';
import { pageService } from '../services/pageService';
import RichTextEditor from '../../../../../components/common/RichTextEditor';
import Loading from '../../../../../components/feedback/Loading';
import ErrorMessage from '../../../../../components/feedback/ErrorMessage';
import { usePageTitle } from "../../../context/PageTitleContext";

export default function PageEdit() {
  usePageTitle('Edit CMS Page', 'Modify the content and settings of this static page');
    
  const { id } = useParams();
  const navigate = useNavigate();

  const [pageData, setPageData] = useState({
    title: '',
    slug: '',
    content: '',
    meta_title: '',
    meta_description: '',
    status: 'published',
    custom_fields: {},
  });

  const [newFields, setNewFields] = useState([]);
  const [newFieldKey, setNewFieldKey] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const fetchPageDetails = async () => {
      try {
        setLoading(true);
        const page = await pageService.getPageById(id);
        setPageData({
          title: page.title || '',
          slug: page.slug || '',
          content: page.content || '',
          meta_title: page.meta_title || '',
          meta_description: page.meta_description || '',
          status: page.status || 'published',
          custom_fields: page.custom_fields || {},
        });
      } catch (err) {
        console.error('Failed to fetch page details:', err);
        setError('Could not load CMS page data.');
      } finally {
        setLoading(false);
      }
    };

    fetchPageDetails();
  }, [id]);

  const handleCustomFieldChange = (key, value) => {
    setPageData((prev) => ({
      ...prev,
      custom_fields: {
        ...prev.custom_fields,
        [key]: value,
      },
    }));
  };

  const handleAddNewField = () => {
    if (!newFieldKey.trim()) return;
    const formattedKey = newFieldKey.trim().toLowerCase().replace(/\s+/g, '_');

    if (
      pageData.custom_fields[formattedKey] !== undefined ||
      newFields.some((f) => f.key === formattedKey)
    ) {
      alert('A custom field with this key already exists.');
      return;
    }

    setNewFields((prev) => [...prev, { key: formattedKey, value: newFieldValue }]);
    setPageData((prev) => ({
      ...prev,
      custom_fields: {
        ...prev.custom_fields,
        [formattedKey]: newFieldValue,
      },
    }));

    setNewFieldKey('');
    setNewFieldValue('');
  };

  const handleRemoveNewField = (keyToRemove) => {
    setNewFields((prev) => prev.filter((f) => f.key !== keyToRemove));
    setPageData((prev) => {
      const updated = { ...prev.custom_fields };
      delete updated[keyToRemove];
      return { ...prev, custom_fields: updated };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError('');
      setSuccessMessage('');

      await pageService.updatePage(id, pageData);
      setSuccessMessage('Page updated successfully!');
      setNewFields([]);
    } catch (err) {
      console.error('Failed to update page:', err);
      setError(err.response?.data?.message || 'Failed to update page.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="py-32 text-center"><Loading message="Loading editor..." size="lg" /></div>;
  if (error && !pageData.title) return <div className="mx-auto max-w-4xl py-12"><ErrorMessage message={error} /></div>;

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-8 pb-16">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
          >
            <FiArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold capitalize text-slate-900">Editing: {pageData.title}</h1>
            <p className="font-mono text-sm text-slate-500">Slug: /{pageData.slug}</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
        >
          <FiSave className="h-4 w-4" />
          {submitting ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {successMessage && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">{successMessage}</div>}
      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-800">{error}</div>}

      {/* Core Setup */}
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">Page Core Details</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Page Title *</label>
            <input
              type="text"
              required
              value={pageData.title}
              onChange={(e) => setPageData({ ...pageData, title: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Status *</label>
            <select
              value={pageData.status}
              onChange={(e) => setPageData({ ...pageData, status: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Main Content Body</label>
          <RichTextEditor
            value={pageData.content}
            onChange={(content) => setPageData({ ...pageData, content })}
          />
        </div>
      </div>

      {/* Custom Fields Section */}
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">Custom Section Fields</h2>

        <div className="grid grid-cols-1 gap-4">
          {Object.entries(pageData.custom_fields).map(([key, value]) => {
            const isNewlyAdded = newFields.some((f) => f.key === key);

            return (
              <div key={key} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                      {key.replace(/_/g, ' ')}
                    </label>
                    <span className="font-mono text-[10px] text-slate-400">({key})</span>
                  </div>
                  <input
                    type="text"
                    value={value || ''}
                    onChange={(e) => handleCustomFieldChange(key, e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {isNewlyAdded && (
                  <button
                    type="button"
                    onClick={() => handleRemoveNewField(key)}
                    className="mt-6 rounded-lg bg-rose-50 p-2.5 text-rose-600 hover:bg-rose-100"
                    title="Remove unsaved field"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Add New Custom Field Bar */}
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">Add Temporary Custom Field</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Field Key (e.g., cta_button_text)"
              value={newFieldKey}
              onChange={(e) => setNewFieldKey(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
            <input
              type="text"
              placeholder="Field Value"
              value={newFieldValue}
              onChange={(e) => setNewFieldValue(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={handleAddNewField}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <FiPlus className="h-3.5 w-3.5" />
            Add Field
          </button>
        </div>
      </div>

      {/* SEO Metadata */}
      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">SEO Metadata</h2>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Meta Title</label>
          <input
            type="text"
            value={pageData.meta_title}
            onChange={(e) => setPageData({ ...pageData, meta_title: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600">Meta Description</label>
          <textarea
            rows={3}
            value={pageData.meta_description}
            onChange={(e) => setPageData({ ...pageData, meta_description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>
    </form>
  );
}