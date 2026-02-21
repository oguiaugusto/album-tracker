import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext/AuthContext';
import { AuthCard } from '../components/AuthCard';
import { AuthInput } from '../components/AuthInput';
import { Button } from '../components/Button';
import { authWithToast } from '../utils/authWithToast';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { setAccessToken, login } = useAuth();
  const [pending, setPending] = useState(false);

  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();

    setPending(true);
    setFieldErrors({});

    try {
      const res = await authWithToast(login(credentials), {
        loading: 'Signing in...',
        error: 'Login failed',
      });

      setAccessToken(res.data.accessToken);
      navigate('/');
    } catch (errorData: any) {
      if (errorData?.fields) {
        setFieldErrors(errorData.fields);
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthCard title="Sign in to your account">
      <form className="space-y-4 w-full" onSubmit={handleSubmit}>
        <AuthInput
          type="email"
          label="Email"
          placeholder="you@example.com"
          name="email"
          value={credentials.email}
          onChange={handleChange}
          errorMessage={fieldErrors.email}
          disabled={pending}
          required
        />
        <AuthInput
          label="Password"
          type="password"
          placeholder="••••••••"
          name="password"
          value={credentials.password}
          labelLink={{
            to: '/password-recovery',
            text: 'Forgot your password?',
          }}
          onChange={handleChange}
          errorMessage={fieldErrors.password}
          disabled={pending}
          required
        />
        <Button
          type="submit"
          className="w-full mt-4 font-extrabold py-3"
          variant="primary"
          disabled={pending}
        >
          Sign In
        </Button>
        <p className="text-sm text-center text-zinc-400 font-medium">
          <span>{"Don't have an account? "}</span>
          <Link
            to="/register"
            className="text-zinc-200 underline-offset-4 hover:underline"
          >
            Sign up
          </Link>
        </p>
      </form>
    </AuthCard>
  );
};

export { Login };
