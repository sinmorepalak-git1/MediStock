import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Store,
  Building2,
  ShieldCheck,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import Logo from '../components/ui/Logo';
import Modal from '../components/ui/Modal';
import { useApp, DEMO_USERS } from '../context/AppContext';

const ROLES = [
  {
    id: 'retailer',
    label: 'Retailer',
    subtitle: 'Pharmacy & Medical Store',
    icon: Store,
    demoEmail: DEMO_USERS.retailer.email,
  },
  {
    id: 'wholesaler',
    label: 'Wholesaler',
    subtitle: 'Licensed Distributor',
    icon: Building2,
    demoEmail: DEMO_USERS.wholesaler.email,
  },
  {
    id: 'admin',
    label: 'Admin',
    subtitle: 'Platform Operations',
    icon: ShieldCheck,
    demoEmail: DEMO_USERS.admin.email,
  },
];

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginAsRole, addToast } = useApp();

  const [mode, setMode] = useState(searchParams.get('mode') === 'register' ? 'register' : 'login');
  const [selectedRole, setSelectedRole] = useState('retailer');
  const [email, setEmail] = useState(DEMO_USERS.retailer.email);
  const [password, setPassword] = useState('demo-password-2026');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // Register form state
  const [regBusiness, setRegBusiness] = useState('');
  const [regOwner, setRegOwner] = useState('');
  const [regLicense, setRegLicense] = useState('');
  const [regCity, setRegCity] = useState('');

  // Forgot password modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  useEffect(() => {
    const roleCfg = ROLES.find((r) => r.id === selectedRole);
    if (roleCfg) {
      setEmail(roleCfg.demoEmail);
    }
  }, [selectedRole]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    loginAsRole(selectedRole, email ? { email } : {});
    navigate(`/${selectedRole}`);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    const targetRole = selectedRole === 'admin' ? 'retailer' : selectedRole;
    loginAsRole(targetRole, {
      businessName: regBusiness || (targetRole === 'retailer' ? 'New Care Pharmacy' : 'New Pharma Distributors'),
      name: regOwner || 'Demo User',
      licenseNo: regLicense || 'DEMO-LIC-2026',
      location: regCity || 'Mumbai, Maharashtra',
      email: email || `${targetRole}@medistock.demo`,
    });
    addToast('Demo account created and signed in.', 'success', 'Welcome to MediStock');
    navigate(`/${targetRole}`);
  };

  const handleInstantDemo = (roleId) => {
    loginAsRole(roleId);
    navigate(`/${roleId}`);
  };

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#15345B]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Landing Page
          </Link>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-500">
            Frontend Demo Mode • No Real Auth Required
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Panel */}
          <div className="lg:col-span-5 bg-[#15345B] text-white p-7 sm:p-9 flex flex-col justify-between">
            <div className="space-y-6">
              <Logo variant="light" size="lg" />
              <div>
                <h1 className="text-2xl font-extrabold leading-snug">
                  Access Your MediStock Workspace
                </h1>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  Select a role to sign in or launch one of our pre-populated interactive demo
                  dashboards instantly.
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#16A6A1]">
                  One-Click Demo Dashboards
                </p>
                {ROLES.map((role) => {
                  const Icon = role.icon;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => handleInstantDemo(role.id)}
                      className="w-full p-3.5 rounded-2xl bg-white/8 hover:bg-white/15 border border-white/12 flex items-center justify-between gap-3 transition-colors text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#16A6A1]/20 text-[#16A6A1] flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">Demo {role.label}</p>
                          <p className="text-[11px] text-slate-300">{role.subtitle}</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-white group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-white/10 text-xs text-slate-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#16A6A1] shrink-0" />
              All metrics, inventory, and orders run locally in your browser.
            </div>
          </div>

          {/* Right Panel: Form */}
          <div className="lg:col-span-7 p-7 sm:p-10">
            {/* Login / Register Switch */}
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/70">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    mode === 'login' ? 'bg-white text-[#15345B] shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    mode === 'register' ? 'bg-white text-[#15345B] shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  Register Account
                </button>
              </div>
            </div>

            {/* Role Selection Cards */}
            <div className="mb-6">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                Select Portal Role
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {ROLES.filter((r) => mode === 'login' || r.id !== 'admin').map((r) => {
                  const Icon = r.icon;
                  const active = selectedRole === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setSelectedRole(r.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#16A6A1] bg-[#16A6A1]/8 ring-1 ring-[#16A6A1]/30'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <Icon className={`w-4 h-4 mb-1.5 ${active ? 'text-[#16A6A1]' : 'text-slate-400'}`} />
                      <p className="text-xs sm:text-sm font-bold text-[#15345B]">{r.label}</p>
                      <p className="text-[10px] text-slate-500 hidden sm:block truncate">{r.subtitle}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Email or Mobile Number
                  </label>
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="pharmacy@domain.com or +91 98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-slate-300 text-[#16A6A1] focus:ring-[#16A6A1]"
                    />
                    Remember me on this device
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setForgotOpen(true);
                    }}
                    className="font-semibold text-[#16A6A1] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#15345B] text-white text-sm font-semibold hover:bg-[#1E4473] transition-colors cursor-pointer"
                >
                  Login to {ROLES.find((r) => r.id === selectedRole)?.label} Dashboard
                </button>

                <p className="text-center text-xs text-slate-500 pt-2">
                  New to MediStock?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('register')}
                    className="font-semibold text-[#16A6A1] hover:underline cursor-pointer"
                  >
                    Register your pharmacy or distributorship
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Business / Pharmacy Name
                    </label>
                    <input
                      type="text"
                      value={regBusiness}
                      onChange={(e) => setRegBusiness(e.target.value)}
                      placeholder="e.g., HealthFirst Pharmacy"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Authorized Person
                    </label>
                    <input
                      type="text"
                      value={regOwner}
                      onChange={(e) => setRegOwner(e.target.value)}
                      placeholder="e.g., Dr. Rohan Sharma"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Drug License No.
                    </label>
                    <input
                      type="text"
                      value={regLicense}
                      onChange={(e) => setRegLicense(e.target.value)}
                      placeholder="e.g., DL-MH-204810"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      City & State
                    </label>
                    <input
                      type="text"
                      value={regCity}
                      onChange={(e) => setRegCity(e.target.value)}
                      placeholder="e.g., Pune, Maharashtra"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Work Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="procurement@pharmacy.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#16A6A1] text-white text-sm font-semibold hover:bg-[#118A85] transition-colors cursor-pointer"
                >
                  Create Demo Account & Enter Dashboard
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password (Demo)"
        subtitle="Simulated password recovery for demonstration."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                addToast(`Demo reset link sent to ${resetEmail || 'your email'}.`, 'info', 'Reset Email Simulated');
                setForgotOpen(false);
              }}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#15345B] text-white hover:bg-[#1E4473] cursor-pointer"
            >
              Send Reset Link
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[#16A6A1]/12 text-[#118A85] flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <p className="text-xs text-slate-600">
            Enter your registered email or mobile number. In this frontend-only demo, no actual
            email will be dispatched.
          </p>
          <input
            type="text"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            placeholder="pharmacy@domain.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
          />
        </div>
      </Modal>
    </div>
  );
}
