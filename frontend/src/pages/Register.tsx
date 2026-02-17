import React, { useEffect, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { AuthCard } from '../components/AuthCard';
import { AuthInput } from '../components/AuthInput';
import { Button } from '../components/Button';
import { Link } from 'react-router-dom';
import { checkPasswordStrength } from '../utils/checkPasswordStrength';

const Register: React.FC = () => {
  const [fields, setFields] = useState({
    name: '',
    email: '',
    password: '',
    passwordConfirm: '',
  });

  const [isPasswordValid, setIsPasswordValid] = useState(false);
  const [passwordScore, setPasswordScore] = useState(0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFields((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  useEffect(() => {
    const [isValid, score] = checkPasswordStrength(fields.password);

    setIsPasswordValid(isValid);
    setPasswordScore(score);
  }, [fields.password]);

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
        <div className="flex flex-col items-stretch">
          <AuthInput
            label="Password"
            type="password"
            placeholder="••••••••"
            name="password"
            value={fields.password}
            onChange={handleChange}
            tooltipHTML={renderToString(passwordTooltip())}
            passwordToggle
            autoCompleteOff
            required
          />
          <div className="grid grid-cols-5 gap-2 mt-2 mx-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={`password-strength-step-${i}`}
                className={`h-[5px] ${i < passwordScore ? getPasswordStrengthColour(passwordScore) : 'bg-zinc-700/50'}`}
              ></div>
            ))}
          </div>
        </div>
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
