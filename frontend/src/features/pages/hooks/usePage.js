import { useState, useEffect, useCallback } from 'react';
import { pageService } from '../services/pageService';

export function usePage(slug = 'about-us') {
    const [pageData, setPageData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchPage = useCallback(async () => {
        if (!slug) return;
        
        setLoading(true);
        setError(null);

        try {
            // Fetching using the service
            const response = slug === 'about-us' 
                ? await pageService.getAboutPage() 
                : await pageService.getPageBySlug(slug);

            // Supports both wrapped { success: true, data: {...} } and direct object returns
            const data = response?.data || response;
            setPageData(data);
        } catch (err) {
            console.error(`Failed to fetch page data for slug: ${slug}`, err);
            setError(err.message || 'Failed to load page content.');
        } finally {
            setLoading(false);
        }
    }, [slug]);

    useEffect(() => {
        fetchPage();
    }, [fetchPage]);

    return {
        pageData,
        loading,
        error,
        refetch: fetchPage,
    };
}