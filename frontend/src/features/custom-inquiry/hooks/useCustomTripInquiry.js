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
            setSuccessData(null);

            const response = await createCustomTripInquiry(payload);

            // Support an Axios response, Laravel response body,
            // or an already-extracted inquiry object.
            const result =
                response?.data?.data ??
                response?.data ??
                response;

            setSuccessData(result);
            return result;
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Failed to submit inquiry.'
            );
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { submitInquiry, loading, error, successData };
}