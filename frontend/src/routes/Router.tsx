import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PublicRoute } from './PublicRoute';
import { ProtectedRoute } from './ProtectedRoute';
import { AppLayout } from '../components/layouts/AppLayout';
import { AuthLayout } from '../components/layouts/AuthLayout';
import { Login } from '../pages/Login';
import { Register } from '../pages/Register';
import { ForgotPassword } from '../pages/ForgotPassword';
import { ResetPassword } from '../pages/ResetPassword';
import { Search } from '../pages/Search';
import { Library } from '../pages/Library';
import { Album } from '../pages/Album';
import { NotFound } from '../pages/NotFound';
import { useAuth } from '../context/AuthContext/AuthContext';
import { Profile } from '../pages/Profile';

const Router: React.FC = () => {
  const { logout } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route
              path="/reset-password"
              element={<Navigate to="/forgot-password" replace />}
            />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
          </Route>
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout logout={logout} />}>
            <Route path="/" element={<Navigate to="/library" replace />} />
            <Route path="/search" element={<Search />} />
            <Route path="/library" element={<Library />} />
            <Route path="/album/:id" element={<Album />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>
        <Route path="/not-found" element={<NotFound />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export { Router };
