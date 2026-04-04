import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { AlertCircle } from 'lucide-react';
import GoogleLoginButton from '@/components/GoogleLoginButton';

interface AuthRedirectState {
  redirectTo?: string;
  postAuthState?: {
    skipIntro?: boolean;
    role?: 'user' | 'admin';
  };
}

const UserLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const redirectState = location.state as AuthRedirectState | null;

  const navigateAfterAuth = () => {
    navigate(redirectState?.redirectTo || '/dashboard', redirectState?.postAuthState ? { state: redirectState.postAuthState } : undefined);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password, false);
      navigateAfterAuth();
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = (error: string) => {
    setError(error);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
      <div className="w-full max-w-md">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">CS</span>
              </div>
            </div>
            <CardTitle className="text-2xl text-center text-white">User Login</CardTitle>
            <p className="text-center text-slate-400">Sign in with your password or Google.</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-900/20 border border-red-700 rounded-md">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <p className="text-red-300 text-sm">{error}</p>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Email Address</label>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                  required
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Password</label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                  required
                  disabled={loading}
                />
                <div className="flex justify-end">
                  <Link to="/forgot-password" className="text-xs text-blue-400 hover:text-blue-300 underline underline-offset-4">
                    Forgot password?
                  </Link>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>

              <GoogleLoginButton
                onError={handleGoogleError}
                redirectTo={redirectState?.redirectTo || '/dashboard'}
                redirectState={redirectState?.postAuthState}
              />

              <div className="space-y-3 mt-6 pt-4 border-t border-slate-700">
                <p className="text-center text-sm text-slate-400">
                  Don't have an account?{' '}
                  <Link to="/register" state={location.state} className="text-blue-400 hover:text-blue-300 font-medium underline">
                    Register here
                  </Link>
                </p>
                
                <div className="text-center">
                  <p className="text-xs text-slate-500 mb-3">Admin? Visit the admin panel</p>
                  <Link to="/admin-login" className="text-xs text-red-400 hover:text-red-300 font-medium underline">
                    Admin Login →
                  </Link>
                </div>

                <div className="text-center pt-2">
                  <Link to="/" className="text-xs text-slate-500 hover:text-slate-400 underline">
                    ← Back to Home
                  </Link>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UserLogin;
