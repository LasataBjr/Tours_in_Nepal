import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

export default api;


//Central API Client where we can configure authentication, 
// authorization, error handling, CSRF / session behavior where applicable
// request interceptors, response interceptors, without duplicating configuration across the application