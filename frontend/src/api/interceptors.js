// This file contains the API interceptors used in the frontend application.
// It sets up request and response interceptors for the Axios instance to handle authentication, 
// authorization, and error handling in a centralized manner.

import api from './axios';

export const setupInterceptors = () => {
  api.interceptors.request.use(
    (config) => {
      // Check both keys to ensure the token is found regardless of how it was saved
      const token = localStorage.getItem('auth_token') || localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('token');
        if (window.location.pathname.startsWith('/admin')) {
          window.location.href = '/admin/login';
        }
      }
      return Promise.reject(error);
    }
  );
};