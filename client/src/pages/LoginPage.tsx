import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Coffee, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { setCredentials } from '../store/authSlice';
import { authApi } from '../services/authApi';
import { Input } from '../components/ui/Input';
import { PasswordInput } from '../components/ui/PasswordInput';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/Toast';

export const LoginPage: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const from = location.state?.from?.pathname;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await authApi.login({ email, password });
      if (response.success && response.data) {
        dispatch(setCredentials({ user: response.data.user, token: response.data.token }));
        showToast('success', 'Logged in successfully', `Welcome back, ${response.data.user.name}`);

        const target = from || (response.data.user.role === 'CUSTOMER' ? '/customer' : '/admin');
        navigate(target, { replace: true });
      }
    } catch (err: any) {
      const msg = err.message || 'Invalid credentials. Please try again.';
      setErrorMsg(msg);
      showToast('error', 'Login Failed', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-dropdown border border-espresso-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Column: Brand Story (Desktop only) */}
        <div className="lg:col-span-5 bg-espresso-950 text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-500 text-espresso-950 flex items-center justify-center font-bold">
                <Coffee className="w-5 h-5" />
              </div>
              <span className="font-display text-xl font-bold tracking-tight">CaféFlow</span>
            </Link>

            <div className="pt-8 space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                Streamline operations. Delight every guest.
              </h2>
              <p className="text-sm text-espresso-300 leading-relaxed">
                Log in to access your customized dashboard, manage café workflows, and stay connected with real-time operational insights.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-12 border-t border-espresso-900 flex items-center gap-3 text-xs text-espresso-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Secure 256-bit JWT & HTTP-Only Encrypted Auth</span>
          </div>
        </div>

        {/* Right Column: Login Form */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
          <div className="max-w-md w-full mx-auto space-y-6">
            <div>
              <h3 className="font-display text-2xl font-bold text-espresso-900">Sign in to CaféFlow</h3>
              <p className="text-xs text-espresso-500 mt-1">
                Enter your account credentials to continue.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-800">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="admin@cafeflow.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="w-4 h-4" />}
                required
              />

              <PasswordInput
                label="Password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="w-4 h-4" />}
                required
              />

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 cursor-pointer text-espresso-700">
                  <input type="checkbox" className="rounded border-espresso-300 text-espresso-900 focus:ring-espresso-900" />
                  <span>Remember me</span>
                </label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); showToast('info', 'Password Reset', 'Please contact your system administrator to reset password.'); }} className="text-brand-700 hover:underline font-semibold">
                  Forgot password?
                </a>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full py-2.5 font-semibold"
                isLoading={isLoading}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Sign In
              </Button>
            </form>

            {/* Quick Demo Credentials Assistant */}
            <div className="pt-4 border-t border-espresso-100">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-500 mb-2">
                Quick Demo Auto-Fill (Phase 1 Testing):
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('admin@cafeflow.com', 'AdminPass123!')}
                  className="px-2.5 py-1.5 rounded-lg border border-espresso-200 bg-espresso-50 hover:bg-espresso-100 text-espresso-800 text-left font-mono text-[11px]"
                >
                  👑 Admin Demo
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('customer@cafeflow.com', 'CustomerPass123!')}
                  className="px-2.5 py-1.5 rounded-lg border border-espresso-200 bg-espresso-50 hover:bg-espresso-100 text-espresso-800 text-left font-mono text-[11px]"
                >
                  ☕ Customer Demo
                </button>
              </div>
            </div>

            <p className="text-center text-xs text-espresso-600">
              Don't have an account yet?{' '}
              <Link to="/register" className="font-semibold text-brand-700 hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
