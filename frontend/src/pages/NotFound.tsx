import React from 'react';
import { useAuth } from '../context/AuthContext/AuthContext';
import { Link, Navigate } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';

const NotFound: React.FC = () => {
  usePageTitle('Page not found');
  const { accessToken, loading } = useAuth();

  if (!accessToken && !loading) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="w-full flex flex-col items-center justify-center h-screen py-16 text-zinc-100">
      <p className="text-8xl select-none">404</p>
      <p className="text-2xl">This page doesn't seem to exist.</p>
      <p className="text-zinc-400">
        You can keep looking for it, or head back to{' '}
        <Link
          to="/library"
          className="text-sky-400 hover:underline hover:underline-offset-5 active:text-sky-500"
        >
          your library
        </Link>
      </p>
    </div>
  );
};

export { NotFound };
