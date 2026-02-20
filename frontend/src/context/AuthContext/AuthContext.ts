import { createContext, useContext } from 'react';

type AuthContextType = {
  accessToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  setAccessToken: (token: string | null) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export { AuthContext, useAuth };
