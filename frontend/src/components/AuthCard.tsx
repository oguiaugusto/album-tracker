import React, { type PropsWithChildren } from 'react';
import logo from '../assets/logo.png';

type Props = PropsWithChildren & {
  title: string;
};

const AuthCard: React.FC<Props> = (p) => {
  return (
    <div className="w-full bg-zinc-800/60 rounded-xl ring-1 ring-zinc-800 shadow-xl p-8 flex flex-col items-center space-y-6">
      <div className="flex flex-col items-center space-y-4">
        <img src={logo} alt="Album Tracker logo" className="w-36" />
        <h1 className="text-xl font-semibold text-zinc-100">{p.title}</h1>
      </div>
      {p.children}
    </div>
  );
};

export { AuthCard };
