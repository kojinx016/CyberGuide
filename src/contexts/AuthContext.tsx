import React, { createContext, useContext, useEffect, useState } from 'react';

interface User {
  _id: string;
  username: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  role: 'user' | 'admin';
  lastLogin?: string;
  numberOfIncidentsReported: number;
  accountCreatedAt: string;
}

interface AuthContextType {
  user: User | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  token: string | null;
  loading: boolean;
  login: (identifier: string, password: string, isAdmin?: boolean) => Promise<void>;
  loginWithGoogle: (googleId: string, email: string, fullName: string, profilePhoto?: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => void;
  updateUserProfile: (data: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const clearStoredAuth = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  };

  const persistAuth = (authToken: string, nextUser: User) => {
    setToken(authToken);
    setUser(nextUser);
    localStorage.setItem('authToken', authToken);
    localStorage.setItem('user', JSON.stringify(nextUser));
  };

  // Load user from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('user');

    const restoreSession = async () => {
      if (!storedToken || !storedUser) {
        setLoading(false);
        return;
      }

      try {
        const parsedUser = JSON.parse(storedUser) as User;
        const endpoint = parsedUser.role === 'admin' ? '/api/auth/admin/profile' : '/api/auth/user/profile';
        const response = await fetch(endpoint, {
          headers: {
            'Authorization': `Bearer ${storedToken}`,
          },
        });

        if (!response.ok) {
          throw new Error('Stored session is invalid');
        }

        const refreshedUser = await response.json();
        setToken(storedToken);
        setUser(refreshedUser);
        localStorage.setItem('user', JSON.stringify(refreshedUser));
      } catch (error) {
        console.error('Failed to load stored auth:', error);
        clearStoredAuth();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const login = async (identifier: string, password: string, isAdmin = false) => {
    try {
      const endpoint = isAdmin ? '/api/auth/admin/login' : '/api/auth/user/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isAdmin ? { adminId: identifier, password } : { email: identifier, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Login failed');
      }

      const data = await response.json();
      const userData = isAdmin ? data.admin : data.user;

      persistAuth(data.token, userData);
    } catch (error) {
      throw error;
    }
  };

  const loginWithGoogle = async (googleId: string, email: string, fullName: string, profilePhoto?: string) => {
    try {
      const response = await fetch('/api/auth/google/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ googleId, email, fullName, profilePhoto }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Google login failed');
      }

      const data = await response.json();
      persistAuth(data.token, data.user);
    } catch (error) {
      throw error;
    }
  };

  const register = async (data: any) => {
    try {
      const response = await fetch('/api/auth/user/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Registration failed');
      }

      const responseData = await response.json();
      persistAuth(responseData.token, responseData.user);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    clearStoredAuth();
  };

  const updateUserProfile = async (data: any) => {
    try {
      if (!token) throw new Error('No token found');

      const endpoint = user?.role === 'admin' ? '/api/auth/admin/profile' : '/api/auth/user/profile';
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Update failed');
      }

      const responseData = await response.json();
      const updatedUser = responseData.user || responseData.admin;
      
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error) {
      throw error;
    }
  };

  const value: AuthContextType = {
    user,
    isAdmin: user?.role === 'admin' || false,
    isAuthenticated: !!user && !!token,
    token,
    loading,
    login,
    loginWithGoogle,
    register,
    logout,
    updateUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
