import { useState, useEffect, useCallback } from 'react';
import { packageService } from '../services/packageService';

export function usePackage(slug) {
  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPackage = useCallback(async () => {
      if (!slug) {
          setPkg(null);
          setLoading(false);
          return;
      }
    try {
      setLoading(true);
      setError(null);
      const response = await packageService.getPackageBySlug(slug);
      
      // Based on your JSON shape: { success: true, data: { ... } }
      setPkg(response.data || null);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load package details');
    } finally {
      setLoading(false);
    }
  }, [slug]); // Memoize fetchPackage to avoid unnecessary re-renders when slug changes

  useEffect(() => {
    fetchPackage();
  }, [fetchPackage]); // Fetch package details on mount and whenever slug changes

  return {
    package: pkg,
    loading,
    error,
    refetch: fetchPackage,
  };
}