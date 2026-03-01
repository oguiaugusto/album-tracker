import React, { useEffect, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { checkPasswordStrength } from '../utils/checkPasswordStrength';
import { AuthInput } from '../components/AuthInput';

type Props = {
  value: string;
  fieldError: string;
  pending: boolean;
  autoCompleteOff?: boolean;
  label?: string;
  name?: string;
  bgAndBorder?: string;
  handleChange: React.ChangeEventHandler<HTMLInputElement, Element>;
};

function usePasswordInput(p: Props) {
  const [passwordScore, setPasswordScore] = useState(0);
  const [isPasswordValid, setIsPasswordValid] = useState(false);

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
    const [isValid, score] = checkPasswordStrength(p.value);

    setIsPasswordValid(isValid);
    setPasswordScore(score);
  }, [p.value]);

  const renderPasswordInput = () => (
    <div className="flex flex-col items-stretch">
      <AuthInput
        label={p.label ?? 'Password'}
        type="password"
        placeholder="••••••••"
        name={p.name ?? 'password'}
        value={p.value}
        onChange={p.handleChange}
        errorMessage={p.fieldError}
        bgAndBorder={p.bgAndBorder}
        disabled={p.pending}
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
  );

  return { isPasswordValid, renderPasswordInput };
}

export { usePasswordInput };
