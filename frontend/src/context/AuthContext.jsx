import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService, invitationService } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('hackmate_user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('hackmate_token') || null);
  const [loading, setLoading] = useState(true);
  const [pendingInvitesCount, setPendingInvitesCount] = useState(0);

  const fetchPendingInvites = useCallback(async () => {
    if (!token) return;
    try {
      const res = await invitationService.getMyInvitations();
      if (res.data && res.data.pendingCount !== undefined) {
        setPendingInvitesCount(res.data.pendingCount);
      }
    } catch (err) {
      // silently ignore background invite check error
    }
  }, [token]);

  // Verify auth token on initial load
  useEffect(() => {
    const verifyUser = async () => {
      const storedToken = localStorage.getItem('hackmate_token');
      if (!storedToken) {
        setLoading(false);
        return;
      }

      try {
        const res = await authService.getMe();
        if (res.data && res.data.user) {
          setUser(res.data.user);
          localStorage.setItem('hackmate_user', JSON.stringify(res.data.user));
          fetchPendingInvites();
        }
      } catch (err) {
        console.warn('[Auth] Session expired or invalid');
        logout();
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, [fetchPendingInvites]);

  const login = async (email, password) => {
    const res = await authService.login({ email, password });
    const { token: newToken, user: newUser } = res.data;

    localStorage.setItem('hackmate_token', newToken);
    localStorage.setItem('hackmate_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);

    // Refresh pending invites
    try {
      const invRes = await invitationService.getMyInvitations();
      if (invRes.data && invRes.data.pendingCount !== undefined) {
        setPendingInvitesCount(invRes.data.pendingCount);
      }
    } catch {
      // ignore
    }

    return newUser;
  };

  const register = async (userData) => {
    const res = await authService.register(userData);
    const { token: newToken, user: newUser } = res.data;

    localStorage.setItem('hackmate_token', newToken);
    localStorage.setItem('hackmate_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    return newUser;
  };

  const logout = () => {
    localStorage.removeItem('hackmate_token');
    localStorage.removeItem('hackmate_user');
    setToken(null);
    setUser(null);
    setPendingInvitesCount(0);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('hackmate_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        isAdmin: user?.role === 'admin',
        pendingInvitesCount,
        login,
        register,
        logout,
        updateUser,
        refreshInvitesCount: fetchPendingInvites,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
