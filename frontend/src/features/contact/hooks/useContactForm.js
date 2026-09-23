import { useState } from 'react';
import { contactService } from '../services/contactService';

export function useContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    inquiry_type: 'general',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const submitForm = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMessage(null);
    setErrors({});

    try {
      const response = await contactService.submitInquiry(formData);
      setSuccessMessage(response.message || 'Your message has been submitted successfully.');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        inquiry_type: 'general',
        message: '',
      });
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
      } else {
        setErrors({ general: err.message || 'Failed to submit inquiry. Please try again.' });
      }
    } finally {
      setLoading(false);
    }
  };

  return {
    formData,
    loading,
    successMessage,
    errors,
    handleChange,
    submitForm,
  };
}