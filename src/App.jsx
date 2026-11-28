import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import ToastContainer from './components/ui/ToastContainer';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import RetailerDashboard from './pages/retailer/RetailerDashboard';
import WholesalerDashboard from './pages/wholesaler/WholesalerDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

function RecoveryRedirector() {
  const { isPasswordRecovery } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (isPasswordRecovery) {
      navigate('/reset-password', { replace: true });
    }
  }, [isPasswordRecovery, navigate]);

  return null;
}

function RoleGate({ role, children }) {
  const { currentUser, authLoading } = useApp();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F5F8FC] flex items-center justify-center">
        <div className="text-center space-y-2.5">
          <div className="w-8 h-8 border-2 border-[#16A6A1] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-medium text-slate-500">Verifying session & role...</p>
        </div>
      </div>
    );
  }

  // Strictly require an authenticated user; never trust route URL alone
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Enforce DB-validated role: redirect users attempting to visit another role's routes
  if (currentUser.role !== role) {
    return <Navigate to={`/${currentUser.role}`} replace />;
  }

  return children;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <RecoveryRedirector />
        <ToastContainer />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route
            path="/retailer/*"
            element={
              <RoleGate role="retailer">
                <RetailerDashboard />
              </RoleGate>
            }
          />
          <Route
            path="/wholesaler/*"
            element={
              <RoleGate role="wholesaler">
                <WholesalerDashboard />
              </RoleGate>
            }
          />
          <Route
            path="/admin/*"
            element={
              <RoleGate role="admin">
                <AdminDashboard />
              </RoleGate>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
