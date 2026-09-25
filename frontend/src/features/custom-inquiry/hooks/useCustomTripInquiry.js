import { useState } from 'react';
import { createCustomTripInquiry } from '../services/customTripInquiryService';

export function useCustomTripInquiry() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [successData, setSuccessData] = useState(null);

    const submitInquiry = async (payload) => {
        try {
            setLoading(true);
            setError(null);
            const data = await createCustomTripInquiry(payload);
            setSuccessData(data);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Failed to submit inquiry.');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { submitInquiry, loading, error, successData };
}