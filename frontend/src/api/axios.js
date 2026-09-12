import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

export default api;


//Central API Client where we can configure authentication, 
// authorization, error handling, CSRF / session behavior where applicable
// request interceptors, response interceptors, without duplicating configuration across the application