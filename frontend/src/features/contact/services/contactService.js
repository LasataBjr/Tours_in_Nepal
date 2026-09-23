import axios from "../../../api/axios"; 

export const contactService = {
  /**
   * Submit a new contact or booking inquiry message.
   * 
   * @param {Object} formData 
   * @returns {Promise}
   */
  async submitInquiry(formData) {
    try {
      const response = await axios.post('/v1/contact-inquiries', formData);
      return response.data;
    } catch (error) {
      // Pass the validation errors or message up to the component
      throw error.response?.data || { message: 'An unexpected error occurred.' };
    }
  },
};