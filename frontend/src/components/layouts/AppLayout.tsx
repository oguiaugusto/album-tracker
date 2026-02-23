import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { UserRoundIcon } from 'lucide-react';
import iconLogo from '../../assets/icon.png';
import inlineLogo from '../../assets/inline-logo.png';

type Props = {
  logout: () => Promise<void>;
};

const AppLayout: React.FC<Props> = ({ logout }) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="min-h-full bg-zinc-900 text-zinc-100 pb-20">
      <header className="border-b border-zinc-800">
        <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-8">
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
            <nav className="flex gap-6 text-sm relative">
              {[
                { to: '/search', label: 'Search' },
                { to: '/library', label: 'Library' },
              ].map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `relative pb-1 transition-colors ${
                      isActive
                        ? 'text-zinc-100'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {label}
                      {isActive && (
                        <span className="absolute left-0 -bottom-1 h-[2px] w-full bg-zinc-100 rounded" />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setOpen((prev) => !prev)}
              className="h-9 w-9 rounded-full bg-none transition flex items-center justify-center text-sm font-medium"
            >
              <UserRoundIcon
                size={28}
                className="text-zinc-200 hover:drop-shadow-sm hover:drop-shadow-zinc-400"
              />
            </button>
            {open && (
              <div className="absolute z-999 right-0 mt-2 w-44 bg-zinc-800 border border-zinc-700 rounded-md shadow-lg py-1 text-sm">
                <NavLink
                  to="/profile"
                  className="block px-4 py-2 hover:bg-zinc-700"
                  onClick={() => setOpen(false)}
                >
                  Profile
                </NavLink>
                <div className="border-t border-zinc-700 my-1" />
                <button
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-4 py-2 hover:bg-zinc-700 text-red-400"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
};

export { AppLayout };
