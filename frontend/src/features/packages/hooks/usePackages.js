import { useState, useEffect, useCallback, useRef } from 'react';
import { packageService } from '../services/packageService';

export function usePackages(initialParams = {}) {
  const [packages, setPackages] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Keep initialParams stable to prevent re-fetch loops
  const initialParamsRef = useRef(initialParams);
    
  const fetchPackages = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await packageService.getPackages({ ...initialParamsRef.current, ...params });
      
      // Based on your JSON shape: { success: true, data: [...], meta: {...} }
      setPackages(response.data || []);
      setMeta(response.meta || null);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load packages');
    } finally {
      setLoading(false);
    }
  }, []); // Memoize fetchPackages to avoid unnecessary re-renders

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]);// Fetch packages on mount and whenever fetchPackages changes

  return {
    packages,
    meta,
    loading,
    error,
    refetch: fetchPackages, // Expose refetch function to allow manual re-fetching
  };
}