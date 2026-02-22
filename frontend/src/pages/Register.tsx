import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { renderToString } from 'react-dom/server';
import { toast } from 'react-toastify';
import { AuthCard } from '../components/AuthCard';
import { AuthInput } from '../components/AuthInput';
import { Button } from '../components/Button';
import { checkPasswordStrength } from '../utils/checkPasswordStrength';
import { useAuth } from '../context/AuthContext/AuthContext';
import { AUTH_TOAST_OPTIONS, handleAuthErrorToast, loadingAuthToast } from '../utils/authToast';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [pending, setPending] = useState(false);

  const [fields, setFields] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [isPasswordValid, setIsPasswordValid] = useState(false);
  const [passwordScore, setPasswordScore] = useState(0);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFields((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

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
      })

      navigate('/login');
    } catch (err: any) {
      handleAuthErrorToast(err, setFieldErrors, toastId, 'Register failed');
    } finally {
      setPending(false);
    }
  };

  const getPasswordStrengthColour = (score: number) => {
    if (score < 3) return 'bg-red-500';
    if (score >= 3 && score < 5) return 'bg-orange-400';
    return 'bg-green-500';
  };

  const passwordTooltip = () => (
    <div>
      <p className="font-bold">Password must:</p>
      <ul className="list-disc pl-4">
        <li>Be at least 8 characters</li>
        <li>Include at least one letter</li>
        <li>Include at least one number</li>
      </ul>
      <p className="font-bold mt-1">For a stronger password:</p>
      <ul className="list-disc pl-4">
        <li>Mix uppercase and lowercase</li>
        <li>Add special characters</li>
      </ul>
    </div>
  );

  useEffect(() => {
    const [isValid, score] = checkPasswordStrength(fields.password);

    setIsPasswordValid(isValid);
    setPasswordScore(score);
  }, [fields.password]);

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
        <div className="flex flex-col items-stretch">
          <AuthInput
            label="Password"
            type="password"
            placeholder="••••••••"
            name="password"
            value={fields.password}
            onChange={handleChange}
            errorMessage={fieldErrors.password}
            disabled={pending}
            tooltipHTML={renderToString(passwordTooltip())}
            min={8}
            max={30}
            passwordToggle
            autoCompleteOff
            required
          />
          <div className="grid grid-cols-5 gap-2 mt-3 mx-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={`password-strength-step-${i}`}
                className={`h-[5px] ${i < passwordScore ? getPasswordStrengthColour(passwordScore) : 'bg-zinc-700/50'}`}
              ></div>
            ))}
          </div>
        </div>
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
