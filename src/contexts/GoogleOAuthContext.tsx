import React, { createContext, useContext, useEffect, useState } from 'react';

interface GoogleOAuthContextValue {
  googleClientId: string;
  isConfigured: boolean;
  loading: boolean;
}

const GoogleOAuthContext = createContext<GoogleOAuthContextValue>({
  googleClientId: '',
  isConfigured: false,
  loading: true,
});

export const GoogleOAuthConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [googleClientId, setGoogleClientId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadGoogleClientId = async () => {
      const envGoogleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim();

      if (envGoogleClientId && envGoogleClientId !== 'YOUR_GOOGLE_CLIENT_ID') {
        if (!cancelled) {
          setGoogleClientId(envGoogleClientId);
          setLoading(false);
        }
        return;
      }

      try {
        const response = await fetch('/api/auth/options');

        if (!response.ok) {
          if (!cancelled) {
            setLoading(false);
          }
          return;
        }

        const data = await response.json();
        const runtimeClientId = String(data.googleClientId || '').trim();

        if (!cancelled) {
          setGoogleClientId(runtimeClientId);
          setLoading(false);
        }
      } catch (error) {
        console.error('Failed to load Google auth config:', error);

        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadGoogleClientId();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <GoogleOAuthContext.Provider
      value={{
        googleClientId,
        isConfigured: googleClientId.length > 0,
        loading,
      }}
    >
      {children}
    </GoogleOAuthContext.Provider>
  );
};

export const useGoogleOAuthConfig = () => useContext(GoogleOAuthContext);