import { EyeOffIcon, EyeIcon } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';

type Props = {
  name: string;
  value: string;
  label: string;
  type: React.HTMLInputTypeAttribute;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  placeholder?: string;
  autoCompleteOff?: boolean;
  required?: boolean;
  passwordToggle?: boolean;
  errorMessage?: string;
  labelLink?: { to: string; text: string };
};

const AuthInput: React.FC<Props> = (p) => {
  const [showPassword, setShowPassword] = useState(false);

  const renderEye = () => (
    <button
      type="button"
      className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center"
      onClick={() => setShowPassword((p) => !p)}
    >
      {showPassword ? (
        <EyeIcon size={20} className="text-zinc-400" />
      ) : (
        <EyeOffIcon size={20} className="text-zinc-400" />
      )}
    </button>
  );

  return (
    <div className="flex flex-col">
      <label
        htmlFor={p.name}
        className="text-md text-zinc-400 font-semibold ml-1 mb-[2px] flex items-center justify-between"
      >
        <span>{p.label}</span>
        {p.labelLink ? (
          <Link
            to={p.labelLink.to}
            className="text-sm text-zinc-500 underline-offset-4 hover:underline"
          >
            {p.labelLink.text}
          </Link>
        ) : null}
      </label>
      <div className="relative">
        <input
          id={p.name}
          type={
            p.passwordToggle ? (showPassword ? 'text' : 'password') : p.type
          }
          className={`w-full px-4 py-3 text-zinc-100 rounded-lg bg-zinc-900 border border-zinc-700/50 focus:outline-none focus:shadow-sm focus:shadow-zinc-700/50 transition${p.passwordToggle ? ' pr-12' : ''}`}
          aria-autocomplete={p.autoCompleteOff ? 'none' : undefined}
          autoComplete={p.autoCompleteOff ? 'new-password' : undefined}
          placeholder={p.placeholder}
          name={p.name}
          value={p.value}
          onChange={p.onChange}
          required={p.required}
        />
        {p.passwordToggle ? renderEye() : null}
      </div>
      {p.errorMessage ? (
        <p className="text-xs text-red-400 mx-1 mt-[2px]">Error message</p>
      ) : null}
    </div>
  );
};

export { AuthInput };
