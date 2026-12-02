import { createContext, useContext, useEffect, useState } from 'react';
import {
  clearStoredToken,
  fetchCurrentUser,
  getStoredToken,
  loginUser,
  registerUser,
  setStoredToken,
  updateProfile as updateProfileApi,
} from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function restoreSession() {
      const token = getStoredToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await fetchCurrentUser();
        if (!ignore) {
          setUser(data.user);
        }
      } catch {
        clearStoredToken();
        if (!ignore) {
          setUser(null);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      ignore = true;
    };
  }, []);

  async function login(credentials) {
    const data = await loginUser(credentials);
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function register(details) {
    const data = await registerUser(details);
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function updateProfile(details) {
    const data = await updateProfileApi(details);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    clearStoredToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, updateProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
