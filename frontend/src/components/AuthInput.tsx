import { EyeOffIcon, EyeIcon, CircleQuestionMark } from 'lucide-react';
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Tooltip } from 'react-tooltip';

type Props = {
  name: string;
  value: string;
  label: string;
  type: React.HTMLInputTypeAttribute;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  placeholder?: string;
  autoCompleteOff?: boolean;
  autoComplete?: React.HTMLInputAutoCompleteAttribute;
  required?: boolean;
  disabled?: boolean;
  min?: number;
  max?: number;
  passwordToggle?: boolean;
  errorMessage?: string;
  tooltipHTML?: string;
  labelLink?: { to: string; text: string };
  bgAndBorder?: string;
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

  const bgAndBorder =
    p.bgAndBorder ??
    'bg-zinc-900 border-zinc-700/50 focus:shadow-zinc-700/50 disabled:bg-zinc-900/20';

  return (
    <div className="flex flex-col">
      <span className="text-md text-zinc-400 font-semibold ml-1 mb-[2px] flex items-center justify-between">
        <span className="flex items-center gap-2">
          <label htmlFor={p.name}>{p.label}</label>
          {p.tooltipHTML ? (
            <>
              <span
                data-tooltip-id="tooltip"
                data-tooltip-place="right"
                data-tooltip-html={p.tooltipHTML}
              >
                <CircleQuestionMark size={14} />
              </span>
              <Tooltip
                id="tooltip"
                style={{
                  backgroundColor: 'var(--color-zinc-700)',
                  zIndex: '1000',
                }}
              />
            </>
          ) : null}
        </span>
        {p.labelLink ? (
          <Link
            to={p.labelLink.to}
            className="text-sm text-zinc-500 underline-offset-4 hover:underline"
          >
            {p.labelLink.text}
          </Link>
        ) : null}
      </span>
      <div className="relative">
        <input
          id={p.name}
          type={
            p.passwordToggle ? (showPassword ? 'text' : 'password') : p.type
          }
          className={`w-full px-4 py-3 text-zinc-100 rounded-lg border focus:outline-none focus:shadow-sm disabled:text-zinc-400 transition ${bgAndBorder}${p.passwordToggle ? ' pr-12' : ''}`}
          aria-autocomplete={p.autoCompleteOff ? 'none' : undefined}
          autoComplete={
            (p.autoComplete ?? p.autoCompleteOff) ? 'new-password' : undefined
          }
          placeholder={p.placeholder}
          name={p.name}
          value={p.value}
          onChange={p.onChange}
          required={p.required}
          disabled={p.disabled}
          minLength={p.min}
          maxLength={p.max}
        />
        {p.passwordToggle ? renderEye() : null}
      </div>
      {p.errorMessage ? (
        <p className="text-xs text-red-400 mx-1 mt-[2px]">{`"${p.label}" ${p.errorMessage}`}</p>
      ) : null}
    </div>
  );
};

export { AuthInput };
