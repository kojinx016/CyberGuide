import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { LogOut, User, Shield, Menu, X } from 'lucide-react';
import { useState } from 'react';

const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-white">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span>CS</span>
            </div>
            Cyber Sentinel
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2">
                  {isAdmin ? (
                    <>
                      <Shield className="w-4 h-4 text-red-400" />
                      <span className="text-sm font-medium text-slate-300">Admin Panel</span>
                    </>
                  ) : (
                    <>
                      <User className="w-4 h-4 text-blue-400" />
                      <span className="text-sm font-medium text-slate-300">{user?.fullName}</span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {isAdmin ? (
                    <Button
                      onClick={() => navigate('/admin-dashboard')}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      Admin Dashboard
                    </Button>
                  ) : (
                    <Button
                      onClick={() => navigate('/dashboard')}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Dashboard
                    </Button>
                  )}

                  <Button
                    onClick={handleLogout}
                    className="bg-slate-700 hover:bg-slate-600 text-white gap-1"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Button
                  onClick={() => navigate('/login')}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  User Login
                </Button>
                <Button
                  onClick={() => navigate('/admin-login')}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Admin Login
                </Button>
                <Button
                  onClick={() => navigate('/register')}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  Register
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-400 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-700 py-4 space-y-3">
            {isAuthenticated ? (
              <>
                <div className="px-4 py-2 text-sm">
                  {isAdmin ? (
                    <p className="text-slate-300">Admin Panel</p>
                  ) : (
                    <p className="text-slate-300">{user?.fullName}</p>
                  )}
                </div>
                <Button
                  onClick={() => {
                    navigate(isAdmin ? '/admin-dashboard' : '/dashboard');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {isAdmin ? 'Admin Dashboard' : 'Dashboard'}
                </Button>
                <Button
                  onClick={handleLogout}
                  className="w-full bg-red-600 hover:bg-red-700 text-white"
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={() => {
                    navigate('/login');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  User Login
                </Button>
                <Button
                  onClick={() => {
                    navigate('/admin-login');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full bg-red-600 hover:bg-red-700 text-white"
                >
                  Admin Login
                </Button>
                <Button
                  onClick={() => {
                    navigate('/register');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  Register
                </Button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
