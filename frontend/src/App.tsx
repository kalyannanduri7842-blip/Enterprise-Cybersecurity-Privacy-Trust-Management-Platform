import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { LoginPage } from './pages/LoginPage';
import { SecureVaultWorkspace } from './pages/SecureVaultWorkspace';

export const App: React.FC = () => {
  const accessToken = useSelector((s: any) => s.auth.accessToken);
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={accessToken ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/*" element={accessToken ? <SecureVaultWorkspace /> : <Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
