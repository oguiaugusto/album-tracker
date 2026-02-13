import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthCard } from '../components/AuthCard';
import { AuthInput } from '../components/AuthInput';
import { Button } from '../components/Button';

const Login: React.FC = () => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCredentials((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  return (
    <AuthCard title="Sign in to your account">
      <form className="space-y-4 w-full">
        <AuthInput
          type="email"
          label="Email"
          placeholder="you@example.com"
          name="email"
          value={credentials.email}
          onChange={handleChange}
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
          required
        />
        <Button
          type="submit"
          className="w-full mt-4 font-extrabold py-3"
          variant="primary"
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
