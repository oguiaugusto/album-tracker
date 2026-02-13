import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import iconLogo from '../../assets/icon.png';
import inlineLogo from '../../assets/inline-logo.png';

const AppLayout: React.FC = () => {
  return (
    <div className="min-h-full bg-zinc-900 text-zinc-100 pb-20">
      <header className="border-b border-zinc-800">
        <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
          <img
            src={iconLogo}
            alt="Album Tracker icon"
            className="h-[28px] [@media(width>=480px)]:hidden"
          />
          <img
            src={inlineLogo}
            alt="Album Tracker inline logo"
            className="h-[28px] hidden [@media(width>=480px)]:block"
          />
          <nav className="flex gap-3 text-sm">
            <NavLink
              className={({ isActive }) =>
                isActive ? 'text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
              }
              to="/search"
            >
              Search
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                isActive ? 'text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
              }
              to="/library"
            >
              Library
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
};

export { AppLayout };
