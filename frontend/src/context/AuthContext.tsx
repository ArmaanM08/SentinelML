import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { fetchCurrentUser, login as loginRequest, register as registerRequest } from '../services/authApi';
import { clearToken, getStoredUser, setStoredUser, type StoredUser } from '../services/tokenStorage';

type AuthContextValue = {
  user: StoredUser | null;
  isLoading: boolean;
  login: typeof loginRequest;
  register: typeof registerRequest;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StoredUser | null>(getStoredUser());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchCurrentUser()
      .then((currentUser) => {
        if (currentUser) {
          setUser(currentUser);
          setStoredUser(currentUser);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (...args: Parameters<typeof loginRequest>) => {
    const result = await loginRequest(...args);
    setUser(result.user);
    return result;
  };

  const register = async (...args: Parameters<typeof registerRequest>) => {
    const result = await registerRequest(...args);
    setUser(result.user);
    return result;
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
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
