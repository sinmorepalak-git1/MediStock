import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import ToastContainer from './components/ui/ToastContainer';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RetailerDashboard from './pages/retailer/RetailerDashboard';
import WholesalerDashboard from './pages/wholesaler/WholesalerDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

function RoleGate({ role, children }) {
  const { currentUser, loginAsRole } = useApp();

  useEffect(() => {
    if (!currentUser || currentUser.role !== role) {
      loginAsRole(role);
    }
  }, [currentUser, role, loginAsRole]);

  if (!currentUser || currentUser.role !== role) {
    return (
      <div className="min-h-screen bg-[#F5F8FC] flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-[#16A6A1] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-medium text-slate-500">Loading {role} workspace...</p>
        </div>
      </div>
    );
  }

  return children;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ToastContainer />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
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
