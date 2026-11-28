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
  MailCheck,
  AlertCircle,
  Lock,
} from 'lucide-react';
import Logo from '../components/ui/Logo';
import Modal from '../components/ui/Modal';
import { useApp } from '../context/AppContext';

const ROLES = [
  {
    id: 'retailer',
    label: 'Retailer',
    subtitle: 'Pharmacy & Medical Store',
    icon: Store,
  },
  {
    id: 'wholesaler',
    label: 'Wholesaler',
    subtitle: 'Licensed Distributor',
    icon: Building2,
  },
  {
    id: 'admin',
    label: 'Admin',
    subtitle: 'Platform Operations',
    icon: ShieldCheck,
  },
];

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    currentUser,
    isPasswordRecovery,
    isSupabaseConfigured,
    signInWithEmail,
    registerAccount,
    resendVerificationEmail,
    sendPasswordResetEmail,
    loginAsRole,
    addToast,
  } = useApp();

  const [mode, setMode] = useState(searchParams.get('mode') === 'register' ? 'register' : 'login');
  const [selectedRole, setSelectedRole] = useState('retailer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // Register form state
  const [regBusiness, setRegBusiness] = useState('');
  const [regOwner, setRegOwner] = useState('');
  const [regLicense, setRegLicense] = useState('');
  const [regCity, setRegCity] = useState('');

  // Auth status & errors
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('');
  const [resending, setResending] = useState(false);

  // Forgot password modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSending, setResetSending] = useState(false);

  // Redirect already-authenticated users straight to their DB-validated dashboard
  useEffect(() => {
    if (currentUser?.role && !isPasswordRecovery) {
      navigate(`/${currentUser.role}`, { replace: true });
    }
  }, [currentUser, isPasswordRecovery, navigate]);

  // Prevent 'admin' from ever staying selected in Register mode
  useEffect(() => {
    if (mode === 'register' && selectedRole === 'admin') {
      setSelectedRole('retailer');
    }
    setAuthError('');
    setPendingVerifyEmail('');
  }, [mode, selectedRole]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setPendingVerifyEmail('');

    if (!isSupabaseConfigured) {
      const user = loginAsRole(selectedRole, email ? { email } : {});
      if (user) navigate(`/${user.role}`);
      return;
    }

    setSubmitting(true);
    try {
      const user = await signInWithEmail({ email, password });
      if (user.role !== selectedRole) {
        addToast(
          `Signed in with your verified ${user.role} profile.`,
          'info',
          'Role Enforced by Server'
        );
      }
      navigate(`/${user.role}`, { replace: true });
    } catch (err) {
      const msg = err?.message || 'Unable to sign in. Please verify your email and password.';
      setAuthError(msg);
      if (msg.toLowerCase().includes('email not confirmed')) {
        setPendingVerifyEmail(email.trim());
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (password.length < 6) {
      setAuthError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }

    const safeRole = selectedRole === 'wholesaler' ? 'wholesaler' : 'retailer';

    if (!isSupabaseConfigured) {
      const user = loginAsRole(safeRole, {
        businessName: regBusiness || (safeRole === 'retailer' ? 'New Care Pharmacy' : 'New Pharma Distributors'),
        name: regOwner || 'Preview User',
        licenseNo: regLicense || 'DEMO-LIC-2026',
        location: regCity || 'Nagpur, Maharashtra',
        email: email || `${safeRole}@medistock.demo`,
      });
      if (user) navigate(`/${safeRole}`);
      return;
    }

    setSubmitting(true);
    try {
      const res = await registerAccount({
        role: safeRole,
        email,
        password,
        fullName: regOwner,
        businessName: regBusiness,
        licenseNo: regLicense,
        location: regCity,
      });

      if (res.requiresEmailVerification) {
        setPendingVerifyEmail(res.email);
      } else if (res.user) {
        navigate(`/${res.user.role}`, { replace: true });
      }
    } catch (err) {
      setAuthError(err?.message || 'Registration failed. Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!pendingVerifyEmail) return;
    setResending(true);
    try {
      await resendVerificationEmail(pendingVerifyEmail);
    } catch (err) {
      setAuthError(err?.message || 'Could not resend verification email.');
    } finally {
      setResending(false);
    }
  };

  const handleSendResetEmail = async () => {
    if (!resetEmail.trim()) {
      addToast('Please enter your registered email address.', 'warning');
      return;
    }
    setResetSending(true);
    try {
      await sendPasswordResetEmail(resetEmail);
      setForgotOpen(false);
    } catch (err) {
      addToast(err?.message || 'Failed to send reset link.', 'danger');
    } finally {
      setResetSending(false);
    }
  };

  const handlePortalShortcut = (roleId) => {
    if (isSupabaseConfigured) {
      setMode('login');
      setSelectedRole(roleId);
      setAuthError('');
      addToast(`Select or enter your ${roleId} credentials to sign in.`, 'info');
      return;
    }
    const user = loginAsRole(roleId);
    if (user) navigate(`/${roleId}`);
  };

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#15345B]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Landing Page
          </Link>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-500 inline-flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-[#16A6A1]" />
            {isSupabaseConfigured
              ? 'Secured by Supabase Auth & PostgreSQL RLS'
              : 'Preview Mode • Configure .env for Supabase Auth'}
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
                  {isSupabaseConfigured
                    ? 'Sign in with your verified email and password. Your authorized portal role is validated securely from the database.'
                    : 'Configure your Supabase .env credentials to activate live authentication, or preview a workspace below.'}
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#16A6A1]">
                  {isSupabaseConfigured ? 'Role Portals' : 'Workspace Portals'}
                </p>
                {ROLES.map((role) => {
                  const Icon = role.icon;
                  const active = selectedRole === role.id && mode === 'login';
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => handlePortalShortcut(role.id)}
                      className={`w-full p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-colors text-left cursor-pointer group ${
                        active
                          ? 'bg-white/15 border-[#16A6A1]'
                          : 'bg-white/8 hover:bg-white/15 border-white/12'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#16A6A1]/20 text-[#16A6A1] flex items-center justify-center">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">{role.label} Portal</p>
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
              Role permissions are enforced via Supabase Row Level Security.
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

            {/* Email Verification Confirmation Card */}
            {pendingVerifyEmail && (
              <div className="mb-5 p-4 rounded-2xl bg-[#EAF7F6] border border-[#16A6A1]/40 flex items-start gap-3">
                <MailCheck className="w-5 h-5 text-[#118A85] shrink-0 mt-0.5" />
                <div className="flex-1 text-xs space-y-1.5">
                  <p className="font-bold text-[#15345B]">Email Verification Required</p>
                  <p className="text-slate-600">
                    We sent a verification link to <strong>{pendingVerifyEmail}</strong>. Confirm your
                    email address, then sign in below.
                  </p>
                  <button
                    type="button"
                    disabled={resending}
                    onClick={handleResendVerification}
                    className="font-semibold text-[#118A85] hover:underline disabled:opacity-50 cursor-pointer"
                  >
                    {resending ? 'Sending...' : 'Resend verification email'}
                  </button>
                </div>
              </div>
            )}

            {/* Auth Error Alert */}
            {authError && (
              <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {/* Role Selection Cards */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {mode === 'register' ? 'Register As' : 'Select Portal Role'}
                </label>
                {mode === 'register' && (
                  <span className="text-[11px] text-slate-400">
                    Admin signup disabled publicly
                  </span>
                )}
              </div>
              <div className={`grid gap-2.5 ${mode === 'register' ? 'grid-cols-2' : 'grid-cols-3'}`}>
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
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="pharmacy@domain.com"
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
                      placeholder="Enter your password"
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
                    Keep me signed in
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
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-[#15345B] text-white text-sm font-semibold hover:bg-[#1E4473] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Authenticating...'
                    : `Sign In to ${ROLES.find((r) => r.id === selectedRole)?.label} Portal`}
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
                      placeholder="e.g., Nagpur, Maharashtra"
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Password (min 6 chars)
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create password"
                      minLength={6}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Confirm Password
                    </label>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      minLength={6}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#16A6A1]"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-[#16A6A1] text-white text-sm font-semibold hover:bg-[#118A85] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Creating Account...'
                    : `Create ${selectedRole === 'wholesaler' ? 'Wholesaler' : 'Retailer'} Account`}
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
        title="Reset Your Password"
        subtitle="We will send a secure recovery link to your registered email."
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
              disabled={resetSending}
              onClick={handleSendResetEmail}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#15345B] text-white hover:bg-[#1E4473] disabled:opacity-60 cursor-pointer"
            >
              {resetSending ? 'Sending...' : 'Send Reset Link'}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="w-10 h-10 rounded-xl bg-[#16A6A1]/12 text-[#118A85] flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <p className="text-xs text-slate-600">
            Enter your registered MediStock email address. Clicking the link in your email will open
            the password reset screen.
          </p>
          <input
            type="email"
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
