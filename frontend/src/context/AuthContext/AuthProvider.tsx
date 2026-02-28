import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { AuthContext } from './AuthContext';
import { api, cleanApi } from '../../api';

const REGISTER_ENDPOINT = '/auth/register';
const LOGIN_ENDPOINT = '/auth/login';
const LOGOUT_ENDPOINT = '/auth/logout';
const REFRESH_ENDPOINT = '/auth/refresh';
const FORGOT_PASSWORD_ENDPOINT = '/auth/forgot-password';
const RESET_PASSWORD_ENDPOINT = '/auth/reset-password';

const AuthProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const register = async (data: Record<string, string>) => {
    await cleanApi.post(REGISTER_ENDPOINT, data);
  };

  const login = async (data: Record<string, string>) => {
    return cleanApi.post<{ accessToken: string }>(LOGIN_ENDPOINT, data);
  };

  const logout = useCallback(async () => {
    await cleanApi.post(LOGOUT_ENDPOINT);
    setAccessToken(null);
  }, []);

  const forgotPassword = async (email: string) => {
    return cleanApi.post<{ sent: boolean }>(FORGOT_PASSWORD_ENDPOINT, {
      email,
    });
  };

  const resetPassword = async (data: Record<string, string>) => {
    return cleanApi.patch<{ success: boolean }>(RESET_PASSWORD_ENDPOINT, data);
  };

  const logoutRef = useRef(logout);
  useEffect(() => {
    logoutRef.current = logout;
  }, [logout]);

  const refreshAttempted = useRef(false);
  useEffect(() => {
    if (refreshAttempted.current) return;
    refreshAttempted.current = true;

    const attemptRefresh = async () => {
      try {
        const res = await cleanApi.post(REFRESH_ENDPOINT);
        setAccessToken(res.data.accessToken);
      } catch {
        setAccessToken((prev) => prev ?? null);
      } finally {
        setLoading(false);
      }
    };

    attemptRefresh();
  }, []);

  const accessTokenRef = useRef<string | null>(null);
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  const refreshPromiseRef = useRef<Promise<string> | null>(null);
  useEffect(() => {
    const reqInterceptor = api.interceptors.request.use((config) => {
      if (accessTokenRef.current) {
        config.headers.Authorization = `Bearer ${accessTokenRef.current}`;
      }
      return config;
    });

    const resInterceptor = api.interceptors.response.use(
      (res) => res,
      async (err) => {
        const originalReq = err.config;

        if (err.response?.status === 401 && !originalReq?._retry) {
          originalReq._retry = true;

          try {
            if (!refreshPromiseRef.current) {
              refreshPromiseRef.current = cleanApi
                .post<{ accessToken: string }>(REFRESH_ENDPOINT)
                .then((res) => {
                  accessTokenRef.current = res.data.accessToken;
                  setAccessToken(res.data.accessToken);
                  return res.data.accessToken;
                })
                .finally(() => {
                  refreshPromiseRef.current = null;
                });
            }

            const newAccessToken = await refreshPromiseRef.current;
            originalReq.headers.Authorization = `Bearer ${newAccessToken}`;

            return api(originalReq);
          } catch (refreshError) {
            await logoutRef.current();
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(err);
      },
    );

    return () => {
      api.interceptors.request.eject(reqInterceptor);
      api.interceptors.response.eject(resInterceptor);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        isAuthenticated: !!accessToken,
        loading,
        setAccessToken,
        register,
        login,
        logout,
        forgotPassword,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export { AuthProvider };
