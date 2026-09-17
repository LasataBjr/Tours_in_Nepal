import { useState, useEffect, useCallback } from 'react';
import { getDestinations, getDestination } from '../services/destinationServices';

export function useDestinations(initialParams = {}) {
    const [destinations, setDestinations] = useState([]);
    const [meta, setMeta] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchDestinations = useCallback(async (params = {}) => {
        try {
        setLoading(true);
        setError(null);
        const res = await getDestinations({ ...initialParams, ...params });
        const rawData = res?.data || res;
        setDestinations(Array.isArray(rawData) ? rawData : []);
        setMeta(res?.meta || null);
        } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to load destinations.');
        setDestinations([]);
        } finally {
        setLoading(false);
        }
    }, [JSON.stringify(initialParams)]);

    useEffect(() => {
        fetchDestinations();
    }, [fetchDestinations]);

    return { destinations, meta, loading, error, refetch: fetchDestinations };
}

export function useDestination(slug) {
    const [destination, setDestination] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!slug) return;
        const fetchDestination = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await getDestination(slug);
            setDestination(res?.data || res);
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Destination not found.');
            setDestination(null);
        } finally {
            setLoading(false);
        }
        };
        fetchDestination();
    }, [slug]);

    return { destination, loading, error };
}