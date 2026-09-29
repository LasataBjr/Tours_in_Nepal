import { useParams, useLocation } from 'react-router-dom';
import Container from '../../components/common/Container';
import Loading from '../../components/feedback/Loading';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import PageHero from '../../features/pages/components/PageHero';
import PolicyContent from '../../features/pages/components/PolicyContent';
import { usePage } from '../../features/pages/hooks/usePage';

export default function PolicyPage() {
  const { slug: paramSlug } = useParams();
  const location = useLocation();
  const slug = paramSlug || location.pathname.replace(/^\//, '');

  const { pageData, loading, error } = usePage(slug);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page-bg">
        <Loading message="Loading document..." size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <Container className="py-32">
        <ErrorMessage message={error} />
      </Container>
    );
  }

  if (!pageData) return null;

  const media = pageData?.media || {};

  return (
  
    <main className="min-h-screen bg-page-bg pb-20">
      <PageHero
        title={pageData.title}
        subtitle={pageData.meta_description || 'Important information regarding our services.'}
        banner={media.banner}
      />

      <Container className="mt-12 max-w-4xl">
        <PolicyContent content={pageData.content} />
      </Container>
    </main>
  );
}