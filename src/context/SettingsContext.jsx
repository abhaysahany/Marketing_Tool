import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

const DEFAULT_SETTINGS = {
  project_name: 'Marketing Suite',
  project_tagline:
    'Top-quality lead generation, personalized lead nurturing, and higher conversion',
  support_email: '',
  logo_url: '',
  favicon_url: '',
};

const SettingsContext = createContext({
  settings: DEFAULT_SETTINGS,
  loading: false,
  refreshSettings: async () => {},
  setSettingsData: () => {},
});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const applyDocumentBranding = useCallback((next) => {
    if (next?.project_name) {
      document.title = next.project_name;
    }
    const iconLink = document.querySelector("link[rel~='icon']");
    if (iconLink) {
      iconLink.href = next?.favicon_url || '/favicon.svg';
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await apiRequest('/settings');
      if (res?.settings) {
        const merged = { ...DEFAULT_SETTINGS, ...res.settings };
        setSettings(merged);
        applyDocumentBranding(merged);
      }
    } catch {
      // Keep default branding if settings endpoint is temporarily unavailable
    } finally {
      setLoading(false);
    }
  }, [applyDocumentBranding]);

  const setSettingsData = useCallback(
    (next) => {
      const merged = { ...DEFAULT_SETTINGS, ...next };
      setSettings(merged);
      applyDocumentBranding(merged);
    },
    [applyDocumentBranding],
  );

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings, setSettingsData }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
