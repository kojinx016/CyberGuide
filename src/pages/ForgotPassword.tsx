import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setPreviewUrl('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/user/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to start password reset');
      }

      setSuccess(data.message || 'If an account exists, a reset link has been sent.');
      setPreviewUrl(typeof data.resetUrl === 'string' ? data.resetUrl : '');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to start password reset');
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
              <div className="w-12 h-12 bg-cyan-600 rounded-lg flex items-center justify-center">
                <Mail className="w-6 h-6 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl text-center text-white">Forgot Password</CardTitle>
            <p className="text-center text-slate-400">Enter your user email address to receive a reset link.</p>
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
                <div className="space-y-3 rounded-md border border-emerald-700 bg-emerald-900/20 p-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                    <p className="text-sm text-emerald-200">{success}</p>
                  </div>

                  {previewUrl && (
                    <div className="rounded-md border border-cyan-700/50 bg-slate-900/60 p-3 text-sm text-slate-200">
                      <p className="mb-2 text-cyan-300">SMTP is not configured, so the reset link is exposed for local use:</p>
                      <a href={previewUrl} className="break-all text-blue-400 underline underline-offset-4 hover:text-blue-300">
                        {previewUrl}
                      </a>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Email Address</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="your@email.com"
                  className="bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                  disabled={loading}
                  required
                />
              </div>

              <Button type="submit" className="w-full bg-cyan-600 text-white hover:bg-cyan-700" disabled={loading}>
                {loading ? 'Sending reset link...' : 'Send Reset Link'}
              </Button>

              <div className="space-y-3 border-t border-slate-700 pt-4 text-center">
                <p className="text-xs text-slate-400">Google-only accounts should continue using Google sign-in.</p>
                <Link to="/login" className="text-sm font-medium text-blue-400 underline underline-offset-4 hover:text-blue-300">
                  Back to login
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;