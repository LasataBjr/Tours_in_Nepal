import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AdminAuthProvider } from "./features/admin/context/AdminAuthContext";
import { SiteSettingProvider } from "./context/SiteSettingContext"; // <-- Import the provider
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SiteSettingProvider> {/* <-- Wrap globally so both public & admin can access settings */}
      <AdminAuthProvider>
        <App />
      </AdminAuthProvider>
    </SiteSettingProvider>
  </StrictMode>,
)