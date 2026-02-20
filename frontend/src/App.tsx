import React from 'react';
import { Bounce, ToastContainer } from 'react-toastify';
import { Router } from './routes/Router';
import { AuthProvider } from './context/AuthContext/AuthProvider';

const App: React.FC = () => {
  return (
    <AuthProvider>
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
      <Router />
    </AuthProvider>
  );
};

export { App };
