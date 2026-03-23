import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { AlertCircle, Shield } from 'lucide-react';

const AdminLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password, true);
      navigate('/admin-dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
      <div className="w-full max-w-md">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="space-y-2">
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center">
                <Shield className="w-7 h-7 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl text-center text-white">Admin Login</CardTitle>
            <p className="text-center text-slate-400">Sign in to the Cyber Sentinel Admin Panel</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-900/20 border border-red-700 rounded-md">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <p className="text-red-300 text-sm">{error}</p>
                </div>
              )}

              <div className="bg-yellow-900/20 border border-yellow-700 p-3 rounded-md">
                <p className="text-yellow-300 text-sm">⚠️ Admin Access Only - Unauthorized access attempts are logged</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Admin Email</label>
                <Input
                  type="email"
                  placeholder="admin@cybersurve.com"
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
              </div>

              <Button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-700 text-white"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Admin Sign In'}
              </Button>

              <div className="space-y-3 mt-6 pt-4 border-t border-slate-700">
                <div className="text-center">
                  <p className="text-xs text-slate-500 mb-3">Not an admin?</p>
                  <Link to="/login" className="text-xs text-blue-400 hover:text-blue-300 font-medium underline">
                    Regular User Login ←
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

export default AdminLogin;
