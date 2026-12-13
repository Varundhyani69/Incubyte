import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Ticket, ArrowRight, Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/auth';
import { loginSchema, type LoginFormData } from '../utils/validation';

const BRAND = '#6C3CE5';

const PERKS = [
  { emoji: '⚡', text: 'Instant digital tickets' },
  { emoji: '🎯', text: 'Personalised event picks' },
  { emoji: '🔒', text: 'Secure, one-tap checkout' },
];

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const res = await authApi.login(data.email, data.password);
      login(res.token, res.user);
      toast.success('Welcome back!');
      navigate(res.user.role === 'admin' ? '/admin' : '/events');
    } catch (err: any) {
      toast.error(
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Invalid credentials.'
      );
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Left panel ── */}
      <div
        className="hidden lg:flex lg:w-5/12 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: `linear-gradient(160deg, #1a0a42 0%, ${BRAND} 100%)` }}
      >
        {/* Background texture circles */}
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-20" style={{ background: BRAND }} />
        <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full opacity-10 bg-white" />

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 font-black text-xl text-white z-10">
          <Ticket className="w-6 h-6" />
          EventBook
        </Link>

        {/* Copy */}
        <div className="z-10">
          <h2 className="text-4xl font-black text-white leading-tight mb-4">
            Your next great<br />
            <span style={{ color: '#c4b5fd' }}>experience</span><br />
            is one click away.
          </h2>
          <p className="text-white/60 text-sm mb-8 leading-relaxed">
            Sign in to access your tickets, track upcoming events, and pick up right where you left off.
          </p>
          <ul className="space-y-3">
            {PERKS.map(p => (
              <li key={p.text} className="flex items-center gap-3 text-white/80 text-sm">
                <span className="text-base">{p.emoji}</span>
                {p.text}
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom quote */}
        <p className="text-white/30 text-xs z-10">
          Trusted by 50,000+ event-goers
        </p>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-2 font-black text-lg mb-8 lg:hidden" style={{ color: BRAND }}>
            <Ticket className="w-5 h-5" /> EventBook
          </Link>

          <h1 className="text-2xl font-black text-gray-900 mb-1">Sign in</h1>
          <p className="text-sm text-gray-500 mb-7">
            New here?{' '}
            <Link to="/register" className="font-semibold hover:underline" style={{ color: BRAND }}>
              Create a free account
            </Link>
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...register('email')}
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={`w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm transition-all outline-none focus:ring-2 ${
                    errors.email
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-gray-200 focus:border-purple-400 focus:ring-purple-100'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-500" role="alert">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...register('password')}
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Your password"
                  className={`w-full pl-9 pr-10 py-2.5 rounded-xl border text-sm transition-all outline-none focus:ring-2 ${
                    errors.password
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-gray-200 focus:border-purple-400 focus:ring-purple-100'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-500" role="alert">{errors.password.message}</p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-white text-sm font-bold transition-all hover:opacity-90 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              style={{ background: BRAND }}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Signing in…
                </span>
              ) : (
                <>Sign in <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-xs text-gray-400 font-medium">Demo credentials</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          {/* Demo credentials — compact two buttons */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Admin', email: 'admin@eventbooking.com', pass: 'Admin@123' },
              { label: 'User',  email: 'user@eventbooking.com',  pass: 'User@123'  },
            ].map(d => (
              <button
                key={d.label}
                type="button"
                onClick={async () => {
                  try {
                    const res = await authApi.login(d.email, d.pass);
                    login(res.token, res.user);
                    toast.success(`Signed in as ${d.label}`);
                    navigate(res.user.role === 'admin' ? '/admin' : '/events');
                  } catch {
                    toast.error('Demo login failed');
                  }
                }}
                className="px-3 py-2 rounded-xl text-xs font-semibold border border-gray-200 text-gray-600 hover:border-purple-300 hover:text-purple-700 hover:bg-purple-50 transition-all text-left"
              >
                <span className="block font-bold text-gray-800">{d.label}</span>
                <span className="text-gray-400 truncate block">{d.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
