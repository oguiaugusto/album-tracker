import React, { type PropsWithChildren } from 'react';

const VARIANTS = {
  primary: 'bg-yellow-500/80 hover:bg-yellow-500/70 text-zinc-100',
  secondary: 'bg-zinc-800 hover:bg-zinc-700/90 text-zinc-100',
  'secondary-light': 'bg-zinc-700 hover:bg-zinc-600/80 text-zinc-100',
};

type Props = PropsWithChildren & {
  variant: keyof typeof VARIANTS;
  type?: React.ButtonHTMLAttributes<HTMLButtonElement>['type'];
  className?: string;
  onClick?: VoidFunction;
};

const Button: React.FC<Props> = (p) => {
  return (
    <button
      className={`${VARIANTS[p.variant]} rounded-lg px-3 py-2 transition text-sm ${p.className ?? ''}`}
      type={p.type}
      onClick={p.onClick}
    >
      {p.children}
    </button>
  );
};

export { Button };
