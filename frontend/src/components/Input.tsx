import React from 'react';

type Props = {
  name: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  placeholder?: string;
  leftElement?: React.ReactNode;
  autoFocus?: boolean;
};

const Input: React.FC<Props> = (p) => {
  const renderLeftElement = () => (
    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center">
      {p.leftElement}
    </div>
  );

  return (
    <div className="relative">
      <input
        className="w-full px-4 py-3 pr-12 text-zinc-100 border rounded-lg border-zinc-800 bg-zinc-950/40 focus:shadow-sm focus:shadow-zinc-800 outline-none"
        aria-autocomplete="none"
        placeholder={p.placeholder}
        name={p.name}
        value={p.value}
        onChange={p.onChange}
        onKeyDown={p.onKeyDown}
        autoFocus={p.autoFocus}
      />
      {p.leftElement ? renderLeftElement() : null}
    </div>
  );
};

export { Input };
