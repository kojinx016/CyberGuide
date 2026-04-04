import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const token = searchParams.get('token')?.trim() || '';

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!token) {
      setError('This password reset link is missing its token. Request a new reset link.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/auth/user/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, confirmPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to reset password');
      }

      setSuccess(data.message || 'Password reset successful. Redirecting to login...');
      setPassword('');
      setConfirmPassword('');

      window.setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
      <div className="w-full max-w-md">
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader className="space-y-2">
            <div className="mb-4 flex items-center justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-600">
                <KeyRound className="h-6 w-6 text-white" />
              </div>
            </div>
            <CardTitle className="text-center text-2xl text-white">Reset Password</CardTitle>
            <p className="text-center text-slate-400">Choose a new password for your Cyber Sentinel account.</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 rounded-md border border-red-700 bg-red-900/20 p-3">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              )}

              {success && (
                <div className="flex items-center gap-2 rounded-md border border-emerald-700 bg-emerald-900/20 p-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  <p className="text-sm text-emerald-200">{success}</p>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">New Password</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                  disabled={loading}
                  required
                />
                <p className="text-xs text-slate-400">Minimum 6 characters</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Confirm New Password</label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="••••••••"
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                  disabled={loading}
                  required
                />
              </div>

              <Button type="submit" className="w-full bg-emerald-600 text-white hover:bg-emerald-700" disabled={loading || !token}>
                {loading ? 'Resetting password...' : 'Reset Password'}
              </Button>

              <div className="space-y-3 border-t border-slate-700 pt-4 text-center">
                <Link to="/forgot-password" className="text-sm font-medium text-cyan-400 underline underline-offset-4 hover:text-cyan-300">
                  Need a new reset link?
                </Link>
                <div>
                  <Link to="/login" className="text-xs text-slate-500 underline hover:text-slate-400">
                    Back to login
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

export default ResetPassword;