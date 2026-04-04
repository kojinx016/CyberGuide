import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { AlertCircle, LogOut, User, Mail, Phone, MapPin } from 'lucide-react';

const UserDashboard: React.FC = () => {
  const { user, logout, updateUserProfile, token } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await updateUserProfile(formData);
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Dashboard</h1>
            <p className="text-slate-400 mt-1">Welcome back, {user.fullName}!</p>
          </div>
          <Button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 text-white gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-4 mb-6 bg-red-900/20 border border-red-700 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 p-4 mb-6 bg-green-900/20 border border-green-700 rounded-lg">
            <p className="text-green-300">{success}</p>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          {/* Stats Cards */}
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-300 text-sm">Incidents Reported</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-blue-400">{user.numberOfIncidentsReported || 0}</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-300 text-sm">Account Type</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-400 capitalize">{user.role || 'User'}</p>
            </CardContent>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-slate-300 text-sm">Member Since</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-300">
                {user.accountCreatedAt
                  ? new Date(user.accountCreatedAt).toLocaleDateString()
                  : 'N/A'}
              </p>
              {user.lastLogin && (
                <p className="text-xs text-slate-400 mt-2">
                  Last login: {new Date(user.lastLogin).toLocaleDateString()}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Profile Card */}
        <Card className="bg-slate-800 border-slate-700 mt-6">
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center gap-2">
              <User className="w-5 h-5" />
              User Profile
            </CardTitle>
            <Button
              onClick={() => setIsEditing(!isEditing)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </Button>
          </CardHeader>
          <CardContent>
            {!isEditing ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-400">Full Name</p>
                    <p className="text-white font-medium">{user.fullName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Username</p>
                    <p className="text-white font-medium">{user.username}</p>
                  </div>
                  <div className="col-span-2">
                    <div className="flex items-center gap-2 text-white">
                      <Mail className="w-4 h-4 text-slate-400" />
                      <div>
                        <p className="text-sm text-slate-400">Email Address</p>
                        <p className="font-medium">{user.email}</p>
                      </div>
                    </div>
                  </div>
                  {user.phoneNumber && (
                    <div className="col-span-2">
                      <div className="flex items-center gap-2 text-white">
                        <Phone className="w-4 h-4 text-slate-400" />
                        <div>
                          <p className="text-sm text-slate-400">Phone Number</p>
                          <p className="font-medium">{user.phoneNumber}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-slate-300">Full Name</label>
                    <Input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      className="bg-slate-700 border-slate-600 text-white mt-1"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="text-sm font-medium text-slate-300">Phone Number</label>
                    <Input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      className="bg-slate-700 border-slate-600 text-white mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-300">Address</label>
                    <Input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Street address"
                      className="bg-slate-700 border-slate-600 text-white mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-300">City</label>
                    <Input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="City"
                      className="bg-slate-700 border-slate-600 text-white mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-300">State</label>
                    <Input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="State"
                      className="bg-slate-700 border-slate-600 text-white mt-1"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-300">Zip Code</label>
                    <Input
                      type="text"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleChange}
                      placeholder="Zip code"
                      className="bg-slate-700 border-slate-600 text-white mt-1"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="text-sm font-medium text-slate-300">Country</label>
                    <Input
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleChange}
                      placeholder="Country"
                      className="bg-slate-700 border-slate-600 text-white mt-1"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                  disabled={loading}
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="bg-slate-800 border-slate-700 mt-6">
          <CardHeader>
            <CardTitle className="text-white">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button
              onClick={() => navigate('/report')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Report Incident
            </Button>
            <Button
              onClick={() => navigate('/incidents')}
              className="bg-purple-600 hover:bg-purple-700"
            >
              View Reports
            </Button>
            <Button className="bg-slate-700 hover:bg-slate-600">View History</Button>
            <Button className="bg-slate-700 hover:bg-slate-600">Support</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UserDashboard;
