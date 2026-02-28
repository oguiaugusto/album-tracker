import type { AxiosRes } from '../../types/misc';
import { createContext, useContext } from 'react';

type AuthContextType = {
  accessToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  setAccessToken: (token: string | null) => void;
  register: (data: Record<string, string>) => Promise<void>;
  login: (data: Record<string, string>) => Promise<
    AxiosRes<{
      accessToken: string;
    }>
  >;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<
    AxiosRes<{
      sent: boolean;
    }>
  >;
  resetPassword: (data: Record<string, string>) => Promise<
    AxiosRes<{
      success: boolean;
    }>
  >;
};

const AuthContext = createContext<AuthContextType | null>(null);

const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export { AuthContext, useAuth };
