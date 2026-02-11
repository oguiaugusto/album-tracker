import React, { type PropsWithChildren } from 'react';
import { NavLink } from 'react-router-dom';
import { Bounce, ToastContainer } from 'react-toastify';

const Wrapper: React.FC<PropsWithChildren> = ({ children }) => {
  return (
    <div className="min-h-full bg-zinc-900 text-zinc-100 pb-20">
      <ToastContainer
        position="top-right"
        autoClose={3000}
        limit={1}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss={false}
        draggable
        pauseOnHover
        theme="dark"
        transition={Bounce}
        className="text-sm"
      />
      <header className="border-b border-zinc-800">
        <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold">Album Tracker</h1>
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
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
};

export { Wrapper };
