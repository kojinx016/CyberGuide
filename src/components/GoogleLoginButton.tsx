import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { useGoogleOAuthConfig } from '@/contexts/GoogleOAuthContext';

interface GoogleLoginButtonProps {
  onError?: (error: string) => void;
  redirectTo?: string;
  redirectState?: unknown;
}

const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({
  onError,
  redirectTo = '/dashboard',
  redirectState,
}) => {
  const navigate = useNavigate();
  const { loginWithGoogle } = useAuth();
  const { isConfigured: isGoogleOAuthConfigured, loading } = useGoogleOAuthConfig();

  const handleGoogleLoginSuccess = async (credentialResponse: any) => {
    try {
      if (!credentialResponse?.credential) {
        throw new Error('Google did not return a valid credential');
      }

      const decoded: any = jwtDecode(credentialResponse.credential);
      const { sub: googleId, email, name, picture } = decoded;
      const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
      const normalizedName = typeof name === 'string' ? name.trim() : '';

      if (!googleId || !normalizedEmail) {
        throw new Error('Google account information is incomplete');
      }

      await loginWithGoogle(googleId, normalizedEmail, normalizedName || normalizedEmail.split('@')[0], picture);
      navigate(redirectTo, redirectState ? { state: redirectState } : undefined);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to process Google login';
      console.error('Google login error:', error);
      onError?.(message);
    }
  };

  const handleGoogleLoginError = () => {
    onError?.('Google login failed. Check that the Google OAuth client is configured correctly.');
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-slate-700"></span>
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-slate-800 px-2 text-slate-400">Or continue with</span>
        </div>
      </div>

      <div className="flex justify-center">
        {loading ? (
          <div className="w-full rounded-md border border-slate-700/60 bg-slate-900/50 px-4 py-3 text-sm text-slate-300">
            Loading Google sign-in...
          </div>
        ) : isGoogleOAuthConfigured ? (
          <GoogleLogin
            onSuccess={handleGoogleLoginSuccess}
            onError={handleGoogleLoginError}
            theme="filled_blue"
            size="large"
            text="signin_with"
          />
        ) : (
          <div className="w-full rounded-md border border-amber-700/40 bg-amber-950/30 px-4 py-3 text-sm text-amber-200">
            Google sign-in is unavailable because the Google client ID is not configured on the server.
          </div>
        )}
      </div>
    </div>
  );
};

export default GoogleLoginButton;
