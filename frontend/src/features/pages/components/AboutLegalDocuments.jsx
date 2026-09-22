import { useState, useEffect } from 'react';
import Container from '../../../components/common/Container';

const DOCUMENTS = [
  {
    id: 1,
    name: 'Company Registration Certificate',
    issuer: 'Office of the Company Registrar, Nepal',
    type: 'image',
    file_url: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/company_registrar-min.jpg',
  },
  {
    id: 2,
    name: 'PAN Certificate',
    issuer: 'Inland Revenue Department, Nepal',
    type: 'image',
    file_url: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/PAN-min.jpg',
  },
  {
    id: 3,
    name: 'Trekking Guide License',
    issuer: 'Ministry of Culture, Tourism & Civil Aviation',
    type: 'image',
    file_url: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/guide-book.jpeg',
  },
  {
    id: 4,
    name: 'Tourism License',
    issuer: "Ministry of Culture, Tourism & Civil Aviation",
    type: 'image',
    file_url: 'http://localhost/Tours-in-Nepal/backend/public/storage/pages/about/tourism-min.jpg',
  },
];

function DocIcon({ type }) {
  return (
    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-light-accent text-brand-blue">
      {type === 'pdf' ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" strokeLinejoin="round" />
          <path d="M14 2v6h6" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="M21 15l-5-5L5 21" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
}

function DocumentModal({ doc, onClose }) {
  useEffect(() => {
    function handleEscape(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-deep-navy/60 p-4" onClick={onClose}>
      <div
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-surface shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-deep-navy">{doc.name}</p>
            <p className="text-xs text-text-secondary">Issued by {doc.issuer}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="flex h-8 w-8 items-center justify-center rounded-full text-text-secondary transition hover:bg-light-accent hover:text-deep-navy"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-auto bg-page-bg p-4">
          {doc.type === 'pdf' ? (
            <iframe src={doc.file_url} title={doc.name} className="h-[60vh] w-full rounded-lg border border-border bg-white" />
          ) : (
            <img src={doc.file_url} alt={doc.name} className="mx-auto max-h-[60vh] rounded-lg object-contain" />
          )}
        </div>
        <div className="border-t border-border px-5 py-3">
          <a
            href={doc.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-brand-blue hover:underline"
          >
            Open full document in new tab →
          </a>
        </div>
      </div>
    </div>
  );
}

export default function AboutLegalDocuments() {
  const [activeDoc, setActiveDoc] = useState(null);

  return (
    <section className="py-16">
      <Container className="mx-auto max-w-4xl">
        <h2 className="mb-1 text-center text-xl font-semibold text-deep-navy md:text-2xl">
          Licenses & Certifications
        </h2>
        <p className="mb-8 text-center text-sm text-text-secondary">Tap any document to view</p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {DOCUMENTS.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => setActiveDoc(doc)}
              className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 text-left transition hover:border-brand-blue/40 hover:shadow-xs"
            >
              <DocIcon type={doc.type} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-deep-navy">{doc.name}</p>
                <p className="truncate text-xs text-text-secondary">{doc.issuer}</p>
              </div>
              <span className="ml-auto flex-shrink-0 text-xs font-medium text-brand-blue">View →</span>
            </button>
          ))}
        </div>
      </Container>

      {activeDoc && <DocumentModal doc={activeDoc} onClose={() => setActiveDoc(null)} />}
    </section>
  );
}