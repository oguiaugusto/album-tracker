import React, { useState } from 'react';
import { AuthCard } from '../components/AuthCard';
import { AuthInput } from '../components/AuthInput';
import { Button } from '../components/Button';
import { Link } from 'react-router-dom';

const Register: React.FC = () => {
  const [fields, setFields] = useState({
    name: '',
    email: '',
    password: '',
    passwordConfirm: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFields((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  return (
    <AuthCard title="Create your account">
      <form className="space-y-4 w-full">
        <AuthInput
          type="name"
          label="Name"
          placeholder="John Doe"
          name="name"
          value={fields.name}
          onChange={handleChange}
          autoCompleteOff
          required
        />
        <AuthInput
          type="email"
          label="Email"
          placeholder="you@example.com"
          name="email"
          value={fields.email}
          onChange={handleChange}
          autoCompleteOff
          required
        />
        <AuthInput
          label="Password"
          type="password"
          placeholder="••••••••"
          name="password"
          value={fields.password}
          onChange={handleChange}
          passwordToggle
          autoCompleteOff
          required
        />
        <AuthInput
          label="Confirm Password"
          type="password"
          placeholder="••••••••"
          name="passwordConfirm"
          value={fields.passwordConfirm}
          onChange={handleChange}
          passwordToggle
          autoCompleteOff
          required
        />
        <Button
          type="submit"
          className="w-full mt-4 font-extrabold py-3"
          variant="primary"
        >
          Sign Up
        </Button>
        <p className="text-sm text-center text-zinc-400 font-medium">
          <span>{'Already have an account? '}</span>
          <Link
            to="/login"
            className="text-zinc-200 underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
};

export { Register };
