import axios from 'axios';
import { useEffect, useState, type PropsWithChildren } from 'react';
import { AuthContext } from './AuthContext';

const AuthProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = async () => {
    await axios.post(
      import.meta.env.VITE_API_URL + '/auth/logout',
      {},
      { withCredentials: true },
    );
    setAccessToken(null);
  };

  const refreshAttempted = useRef(false);
  useEffect(() => {
    if (refreshAttempted.current) return;
    refreshAttempted.current = true;

    const attemptRefresh = async () => {
      try {
        const res = await axios.post(
          VITE_API_URL + '/auth/refresh',
          {},
          { withCredentials: true },
        );

        setAccessToken(res.data.accessToken);
      } catch {
        setAccessToken((prev) => prev ?? null);
      } finally {
        setLoading(false);
      }
    };

    attemptRefresh();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        accessToken,
        isAuthenticated: !!accessToken,
        loading,
        setAccessToken,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export { AuthProvider };
