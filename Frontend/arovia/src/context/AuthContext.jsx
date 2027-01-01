import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const TOKEN_KEY = 'arovia_token';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [providerProfile, setProviderProfile] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setProviderProfile(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const activeToken = localStorage.getItem(TOKEN_KEY);
    if (!activeToken) {
      clearSession();
      setLoading(false);
      return null;
    }

    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${activeToken}`,
        },
      });

      const result = await response.json();
      if (!response.ok) {
        clearSession();
        return null;
      }

      setUser(result.data.user);
      setProviderProfile(result.data.providerProfile || null);
      setToken(activeToken);
      return result.data;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = useCallback(async ({ email, password }) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const result = await response.json();
    if (!response.ok) {
      const err = new Error(result.message || 'Login failed. Please check your credentials.');
      err.errors = result.errors || null;
      throw err;
    }

    const { user: loggedInUser, providerProfile: profile, token: jwtToken } = result.data;
    localStorage.setItem(TOKEN_KEY, jwtToken);
    setToken(jwtToken);
    setUser(loggedInUser);
    setProviderProfile(profile || null);

    return result.data;
  }, []);

  const register = useCallback(async ({ full_name, email, password, phone, role }) => {
    const payload = { full_name, email, password, role };
    if (phone && phone.trim() !== '') {
      payload.phone = phone.trim();
    }

    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    if (!response.ok) {
      const err = new Error(result.message || 'Registration failed. Please try again.');
      err.errors = result.errors || null;
      throw err;
    }

    const { user: newUser, token: jwtToken } = result.data;
    localStorage.setItem(TOKEN_KEY, jwtToken);
    setToken(jwtToken);
    setUser(newUser);
    setProviderProfile(null);

    return result.data;
  }, []);

  const logout = useCallback(async () => {
    const activeToken = localStorage.getItem(TOKEN_KEY);
    try {
      if (activeToken) {
        await fetch(`${API_URL}/auth/logout`, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${activeToken}`,
          },
        });
      }
    } catch {
      // Clear local session even if the server call fails
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = {
    user,
    providerProfile,
    setProviderProfile,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    login,
    register,
    logout,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
