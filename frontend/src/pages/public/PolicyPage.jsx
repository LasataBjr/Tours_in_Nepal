import { useParams, useLocation } from "react-router-dom";
import Container from "../../components/common/Container";
import Loading from "../../components/feedback/Loading";
import ErrorMessage from "../../components/feedback/ErrorMessage";
import PageHero from "../../features/pages/components/PageHero";
import PolicyContent from "../../features/pages/components/PolicyContent";
import { usePage } from "../../features/pages/hooks/usePage";

export default function PolicyPage() {
    const { slug: paramSlug } = useParams();
    const location = useLocation();

    // Fallback or explicit slug extraction if route paths are matched directly
    const slug = paramSlug || location.pathname.replace(/^\//, '');

    const { pageData, loading, error } = usePage(slug);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-page-bg">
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

    if (!pageData) {
        return null;
    }

    const media = pageData?.media || {};

    return (
        <main className="min-h-screen bg-page-bg text-white pb-20">
            <PageHero
                title={pageData.title}
                subtitle={pageData.meta_description || 'Important information regarding our services.'}
                banner={media.banner}
            />

            <Container className="max-w-4xl mt-12">
                <PolicyContent content={pageData.content} />
            </Container>
        </main>
    );
}