import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const SiteSettingContext = createContext(null);

export function SiteSettingProvider({ children }) {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get('/v1/settings');
        setSettings(response.data.data || {});
      } catch (error) {
        console.error('Failed to load site settings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  return (
    <SiteSettingContext.Provider value={{ settings, loading }}>
      {children}
    </SiteSettingContext.Provider>
  );
}

export function useSiteSettings() {
  const context = useContext(SiteSettingContext);
  if (!context) {
    throw new Error('useSiteSettings must be used within a SiteSettingProvider');
  }
  return context;
}