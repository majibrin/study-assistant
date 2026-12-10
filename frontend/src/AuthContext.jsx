import { createContext, useContext, useEffect, useState } from 'react';
import { authAPI, makeAuthAxios } from './api';

const AuthContext = createContext(null);
const authAxios = makeAuthAxios();

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => Boolean(localStorage.getItem('access'))
  );

  const [user, setUser] = useState(null);

  const clearSession = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    localStorage.removeItem('username');
    setUser(null);
    setIsAuthenticated(false);
  };

  useEffect(() => {
    window.addEventListener('auth:expired', clearSession);

    return () => {
      window.removeEventListener('auth:expired', clearSession);
    };
  }, []);

  const startSession = (data) => {
    localStorage.setItem('access', data.access);
    localStorage.setItem('refresh', data.refresh);
    setUser(data.user);
    setIsAuthenticated(true);
    return data.user;
  };

  const login = async (identifier, password) => {
    const res = await authAPI.login({ identifier, password });
    return startSession(res.data);
  };

  const register = async (form) => {
    const res = await authAPI.register(form);
    return startSession(res.data);
  };

  const logout = async () => {
    try {
      await authAPI.logout(
        authAxios,
        localStorage.getItem('refresh')
      );
    } finally {
      clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        isAuthenticated,
        login,
        register,
        logout,
        clearSession,
        authAxios,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
