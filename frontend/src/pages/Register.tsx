import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AuthCard } from '../components/AuthCard';
import { AuthInput } from '../components/AuthInput';
import { Button } from '../components/Button';
import { useAuth } from '../context/AuthContext/AuthContext';
import { usePasswordInput } from '../hooks/usePasswordInput';
import {
  AUTH_TOAST_OPTIONS,
  handleAuthErrorToast,
  loadingAuthToast,
} from '../utils/authToast';
import { usePageTitle } from '../hooks/usePageTitle';

const Register: React.FC = () => {
  usePageTitle('Create your account');

  const navigate = useNavigate();
  const { register } = useAuth();
  const [pending, setPending] = useState(false);

  const [fields, setFields] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFields((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const { isPasswordValid, renderPasswordInput } = usePasswordInput({
    value: fields.password,
    fieldError: fieldErrors.password ?? '',
    pending,
    handleChange,
  });

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();

    if (!isPasswordValid) {
      setFieldErrors({
        password:
          'must have at least 8 characters, including letters and numbers',
      });
      return;
    }

    setPending(true);
    setFieldErrors({});

    const toastId = loadingAuthToast('Creating account...');
    try {
      await register(fields);

      toast.update(toastId, {
        type: 'success',
        render: (
          <div>
            <p className="font-bold">Account Created!</p>
            <p>Please, sign in to your account</p>
          </div>
        ),
        ...AUTH_TOAST_OPTIONS,
      });

      navigate('/login');
    } catch (err: any) {
      handleAuthErrorToast(err, setFieldErrors, toastId, 'Register failed');
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthCard title="Create your account">
      <form className="space-y-4 w-full" onSubmit={handleSubmit}>
        <AuthInput
          type="name"
          label="Name"
          placeholder="John Doe"
          name="name"
          value={fields.name}
          onChange={handleChange}
          errorMessage={fieldErrors.name}
          disabled={pending}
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
          errorMessage={fieldErrors.email}
          disabled={pending}
          autoCompleteOff
          required
        />
        {renderPasswordInput()}
        <Button
          type="submit"
          className="w-full mt-4 font-extrabold py-3"
          variant="primary"
          disabled={pending}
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
