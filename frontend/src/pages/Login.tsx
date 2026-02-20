import axios, { AxiosError } from 'axios';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flip, toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext/AuthContext';
import { AuthCard } from '../components/AuthCard';
import { AuthInput } from '../components/AuthInput';
import { Button } from '../components/Button';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { setAccessToken } = useAuth();
  const [pending, setPending] = useState(false);

  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setPending(true);
    setFieldErrors({});
    toast.dismiss();

    const toastId = toast.loading('Signing in...', {
      position: 'top-center',
      transition: Flip,
    });

    try {
      const res = await axios.post(
        import.meta.env.VITE_API_URL + '/auth/login',
        credentials,
        { withCredentials: true },
      );

      setAccessToken(res.data.accessToken);

      toast.update(toastId, {
        render: 'Welcome back!',
        type: 'success',
        autoClose: 3000,
        isLoading: false,
        closeOnClick: true,
      });

      navigate('/');
    } catch (err: any) {
      const errorData = (
        err as AxiosError<{
          message: string | string[];
          fields: Record<string, string>;
        }>
      ).response?.data;

      if (Object.keys(errorData?.fields || {}).length) {
        setFieldErrors(errorData!.fields);
      } else {
        toast.update(toastId, {
          type: 'error',
          render: errorData?.message || 'Login failed',
          autoClose: 5000,
          isLoading: false,
          closeOnClick: true,
        });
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
