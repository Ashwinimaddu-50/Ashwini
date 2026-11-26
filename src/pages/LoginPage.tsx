import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Lock, Mail, Eye, EyeOff, ArrowRight, ShieldCheck, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { Modal } from '../components/Modal';

const DEMO_ACCOUNTS: { role: UserRole; email: string; desc: string }[] = [
  {
    role: 'Super Admin',
    email: 'superadmin@apaarconnect.demo',
    desc: 'Full directorate access across institutions & users',
  },
  {
    role: 'Institution Admin',
    email: 'instadmin@apaarconnect.demo',
    desc: 'Student enrollment, APAAR verification & reports',
  },
  {
    role: 'Faculty',
    email: 'faculty@apaarconnect.demo',
    desc: 'Academic records, marksheets & student view',
  },
  {
    role: 'Student',
    email: 'student@apaarconnect.demo',
    desc: 'Own academic transcript, documents & status',
  },
];

export const LoginPage: React.FC = () => {
  const { login, loginAsDemoRole, showToast } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('superadmin@apaarconnect.demo');
  const [password, setPassword] = useState('demo1234');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = login(email, password, rememberMe);
    if (result.ok) {
      navigate('/dashboard');
    } else {
      setError(result.error || 'Authentication failed.');
    }
  };

  const handleDemoClick = (role: UserRole) => {
    loginAsDemoRole(role);
    navigate('/dashboard');
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    showToast(`Simulated password reset instructions sent to ${resetEmail}.`, 'info');
    setForgotOpen(false);
    setResetEmail('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-stretch">
      {/* Left Split Panel: Illustration & Portal Summary */}
      <div className="hidden lg:flex lg:w-[52%] bg-[#142B4A] text-white flex-col justify-between p-10 xl:p-14 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight">APAAR CONNECT</div>
              <div className="text-xs text-blue-200">One Student. One Academic Identity.</div>
            </div>
          </div>

          <div className="mt-10 max-w-xl">
            <h1 className="text-3xl xl:text-4xl font-bold tracking-tight text-white leading-tight [text-wrap:balance]">
              Unified Academic Identity &amp; Verification Portal
            </h1>
            <p className="mt-4 text-sm xl:text-base text-blue-100/90 leading-relaxed">
              Manage student enrollments, institutional directories, semester transcripts, and
              APAAR-linked academic verification workflows for AICTE-approved technical institutions
              from a single administrative workspace.
            </p>
          </div>
        </div>

        {/* Campus & Digital Academic Identity Illustration */}
        <div className="relative z-10 my-6 rounded-xl overflow-hidden border border-white/15 bg-[#0F213B] shadow-lg">
          {!imgFailed ? (
            <img
              src="/src/assets/images/login_campus_illustration_1795682205312.jpg"
              alt="Modern engineering institution campus and academic identity network illustration"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-64 xl:h-72 object-cover"
            />
          ) : (
            <div className="w-full h-64 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#142B4A] to-[#1E3A63]">
              <ShieldCheck className="w-12 h-12 text-blue-300 mb-3" />
              <div className="text-sm font-semibold text-white">
                Institutional Student &amp; Credential Registry
              </div>
              <div className="text-xs text-blue-200 mt-1 max-w-sm">
                Centralized verification, transcript governance, and audit compliance.
              </div>
            </div>
          )}
        </div>

        {/* Bottom Prototype Distinction */}
        <div className="relative z-10 flex items-start gap-3 p-4 rounded-xl bg-white/10 border border-white/15 text-xs text-blue-100 leading-relaxed">
          <Info className="w-4 h-4 text-blue-300 shrink-0 mt-0.5" />
          <div>
            <strong className="text-white">Frontend Prototype Notice:</strong> This application uses
            client-side demo authentication and simulated local mock records stored in your browser.
            It is distinct from production authentication and is not connected to live government
            APAAR or AICTE servers.
          </div>
        </div>
      </div>

      {/* Right Split Panel: Login Form */}
      <div className="flex-1 flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14 xl:px-20 bg-white">
        <div className="w-full max-w-md mx-auto">
          {/* Mobile Brand Lockup */}
          <div className="flex lg:hidden items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-xl bg-[#142B4A] flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-base font-bold text-[#142B4A]">APAAR CONNECT</div>
              <div className="text-xs text-slate-500">One Student. One Academic Identity.</div>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-[#142B4A] tracking-tight">Sign in to Portal</h2>
            <p className="text-sm text-slate-500 mt-1.5">
              Enter your institutional credentials or choose a demo role below.
            </p>
          </div>

          {error && (
            <div className="mt-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-[#DC2626]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@institution.edu.in"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:border-[#2563EB] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>Remember Me</span>
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="font-medium text-[#2563EB] hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#142B4A] hover:bg-[#1E3B63] text-white text-sm font-semibold transition-colors shadow-sm"
            >
              <span>Login to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Demo Role Credentials */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#142B4A]">
                One-Click Demo Access (Frontend Only)
              </span>
              <span className="text-[11px] text-slate-400">Pass: demo1234</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => handleDemoClick(acc.role)}
                  className="text-left p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50/60 hover:border-[#2563EB]/50 transition-colors group"
                >
                  <div className="text-xs font-semibold text-[#142B4A] group-hover:text-[#2563EB]">
                    {acc.role}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">{acc.email}</div>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleDemoClick('Authorized Verifier')}
              className="mt-2.5 w-full text-left px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-blue-50/60 hover:border-[#2563EB]/50 transition-colors flex items-center justify-between text-xs"
            >
              <span className="font-semibold text-[#142B4A]">Authorized Verifier</span>
              <span className="text-[11px] text-slate-500">verifier@apaarconnect.demo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Portal Password"
        subtitle="Demo Authentication Notice"
        maxWidth="sm"
      >
        <form onSubmit={handleForgotSubmit} className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Enter your registered institutional email address. In this frontend demo, you can also
            use any one-click role button on the login screen.
          </p>
          <div>
            <label htmlFor="reset-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Institutional Email
            </label>
            <input
              id="reset-email"
              type="email"
              required
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              placeholder="admin@institution.edu.in"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#2563EB] text-white hover:bg-blue-700"
            >
              Send Instructions
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
