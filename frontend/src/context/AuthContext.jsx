import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setUnauthorizedHandler } from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [expiresAt, setExpiresAt] = useState(() => {
    const saved = localStorage.getItem('expiresAt');
    return saved ? Number(saved) : null;
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('token')));
  const [sessionMessage, setSessionMessage] = useState('');

  const clearSession = useCallback((message = '') => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('expiresAt');
    setToken(null);
    setUser(null);
    setExpiresAt(null);
    if (message) setSessionMessage(message);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler((_code, message) => {
      clearSession(message || 'Your session expired. Please sign in again.');
    });
  }, [clearSession]);

  // Verify token on mount
  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      if (expiresAt && Date.now() >= expiresAt) {
        clearSession('Your JWT token has expired. Please sign in again.');
        setLoading(false);
        return;
      }
      try {
        const data = await apiRequest('/auth/me');
        setUser(data.user);
        if (data.tokenExpiresAt) {
          setExpiresAt(data.tokenExpiresAt);
          localStorage.setItem('expiresAt', String(data.tokenExpiresAt));
        }
        localStorage.setItem('user', JSON.stringify(data.user));
      } catch {
        // Unauthorized handler clears session
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [token, expiresAt, clearSession]);

  // Automatic token expiration timer
  useEffect(() => {
    if (!token || !expiresAt) return;
    const msRemaining = expiresAt - Date.now();
    if (msRemaining <= 0) {
      clearSession('Your JWT token has expired. Please sign in again.');
      return;
    }
    const timer = setTimeout(() => {
      clearSession('Your JWT token has expired. Please sign in again.');
    }, msRemaining);
    return () => clearTimeout(timer);
  }, [token, expiresAt, clearSession]);

  const persistAuth = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    if (data.expiresAt) {
      localStorage.setItem('expiresAt', String(data.expiresAt));
    }
    setToken(data.token);
    setUser(data.user);
    setExpiresAt(data.expiresAt || null);
    setSessionMessage('');
  };

  const register = async (payload) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    persistAuth(data);
    return data;
  };

  const login = async (payload) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    persistAuth(data);
    return data;
  };

  const logout = async () => {
    try {
      if (token) {
        await apiRequest('/auth/logout', { method: 'POST' });
      }
    } catch {
      // Proceed with local logout even if token already expired
    } finally {
      clearSession('');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        expiresAt,
        loading,
        isAuthenticated: Boolean(token && user),
        sessionMessage,
        setSessionMessage,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
