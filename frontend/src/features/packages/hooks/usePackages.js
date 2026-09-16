import { useState, useEffect, useCallback } from 'react';
import { packageService } from '../services/packageService';

export function usePackages(initialParams = {}) {
  const [packages, setPackages] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Convert object to a string so useEffect can watch it without infinite loop issues
  const paramsString = JSON.stringify(initialParams);
    
  const fetchPackages = useCallback(async (customParams = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      // Merge initialParams with any manual override parameters passed to refetch
      const response = await packageService.getPackages({ ...initialParams, ...customParams });
      
      setPackages(response.data || []);
      setMeta(response.meta || null);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load packages');
    } finally {
      setLoading(false);
    }
  }, [paramsString]); // Re-create fetchPackages when filters change

  useEffect(() => {
    fetchPackages();
  }, [fetchPackages]); // Triggers fetch whenever paramsString changes

  return {
    packages,
    meta,
    loading,
    error,
    refetch: fetchPackages,
  };
}