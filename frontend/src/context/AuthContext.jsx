import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authService } from '../services/authService';
import { userService } from '../services/userService';

const AuthContext = createContext(null);

const getStoredToken = () =>
  localStorage.getItem('talksync_token') || sessionStorage.getItem('talksync_token');

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(getStoredToken);
  const [loading, setLoading] = useState(Boolean(getStoredToken()));

  const refreshProfile = useCallback(async () => {
    const activeToken = getStoredToken();
    if (!activeToken) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const res = await userService.getProfile();
      setUser(res.data.user);
      return res.data.user;
    } catch {
      localStorage.removeItem('talksync_token');
      sessionStorage.removeItem('talksync_token');
      setToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const setSession = (newToken, newUser, rememberMe = true) => {
    localStorage.removeItem('talksync_token');
    sessionStorage.removeItem('talksync_token');
    if (rememberMe) {
      localStorage.setItem('talksync_token', newToken);
    } else {
      sessionStorage.setItem('talksync_token', newToken);
    }
    setToken(newToken);
    setUser(newUser);
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // ignore network errors on logout
    } finally {
      localStorage.removeItem('talksync_token');
      sessionStorage.removeItem('talksync_token');
      setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        setUser,
        setSession,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
