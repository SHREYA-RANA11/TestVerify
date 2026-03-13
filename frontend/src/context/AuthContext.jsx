import React, { createContext, useState, useContext, useEffect } from 'react';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('authToken'));

  useEffect(() => {
    if (token) {
      // Verify token and load user data
      verifyToken();
    } else {
      setLoading(false);
    }
  }, [token]);

  const verifyToken = async () => {
    try {
      // You can implement token verification here
      // const response = await api.get('/auth/verify');
      // setUser(response.data.user);
      
      // For now, simulate a demo user
      setUser({
        id: 'demo_user',
        name: 'Demo User',
        email: 'demo@example.com',
        subscriptionTier: 'premium'
      });
    } catch (error) {
      console.error('Token verification failed:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setLoading(true);
      // Implement actual login
      // const response = await api.post('/auth/login', { email, password });
      // const { token, user } = response.data;
      
      // Simulate login
      const mockToken = 'mock_jwt_token_' + Date.now();
      localStorage.setItem('authToken', mockToken);
      setToken(mockToken);
      setUser({
        id: 'user_1',
        name: 'John Doe',
        email,
        subscriptionTier: 'premium'
      });
      
      toast.success('Login successful!');
      return true;
    } catch (error) {
      toast.error('Login failed. Please check your credentials.');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    setToken(null);
    setUser(null);
    toast.success('Logged out successfully');
  };

  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
    subscriptionTier: user?.subscriptionTier || 'free'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};