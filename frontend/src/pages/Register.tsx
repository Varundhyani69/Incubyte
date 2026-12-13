import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Ticket, ArrowRight, Mail, Lock, CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/auth';
import { registerSchema, type RegisterFormData } from '../utils/validation';

const BRAND = '#6C3CE5';

/* ── Password strength ─────────────────────────────────────────── */
interface Strength { score: number; label: string; barColor: string; textColor: string }
function getStrength(pw: string): Strength {
  if (!pw) return { score: 0, label: '', barColor: '', textColor: '' };
  let s = 0;
  if (pw.length >= 8)            s++;
  if (/[A-Z]/.test(pw))         s++;
  if (/[0-9]/.test(pw))         s++;
  if (/[^A-Za-z0-9]/.test(pw))  s++;
  if (pw.length >= 12)           s++;
  if (s <= 1) return { score: s, label: 'Weak',   barColor: 'bg-red-500',   textColor: 'text-red-500'   };
  if (s <= 2) return { score: s, label: 'Fair',   barColor: 'bg-yellow-500',textColor: 'text-yellow-600'};
  if (s <= 3) return { score: s, label: 'Good',   barColor: 'bg-blue-500',  textColor: 'text-blue-600'  };
  return               { score: s, label: 'Strong', barColor: 'bg-green-500', textColor: 'text-green-600' };
}

/* ── Rule pill ─────────────────────────────────────────────────── */
function Rule({ met, text }: { met: boolean; text: string }) {
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium transition-colors ${met ? 'text-green-600' : 'text-gray-400'}`}>
      {met
        ? <CheckCircle2 className="w-3.5 h-3.5" />
        : <XCircle      className="w-3.5 h-3.5" />}
      {text}
    </span>
  );
}

/* ── Feature list shown in left panel ─────────────────────────── */
const FEATURES = [
  { emoji: '🎫', text: 'Digital tickets delivered instantly' },
  { emoji: '🔄', text: 'Free cancellation before event starts' },
  { emoji: '📊', text: 'Full booking history in one place' },
  { emoji: '🔒', text: 'Your data is never sold or shared' },
];

/* ── Page ──────────────────────────────────────────────────────── */
export const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPw,  setShowPw]  = useState(false);
  const [showCfm, setShowCfm] = useState(false);
  const [pwValue, setPwValue] = useState('');

  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  const strength = getStrength(pwValue);

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const res = await authApi.register(data.email, data.password);
      login(res.token, res.user);
      toast.success('Account created — welcome!');
      navigate('/events');
    } catch (err: any) {
      toast.error(
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Registration failed. Please try again.'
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
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-20" style={{ background: BRAND }} />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full opacity-10 bg-white" />

        <Link to="/" className="flex items-center gap-2.5 font-black text-xl text-white z-10">
          <Ticket className="w-6 h-6" />
          EventBook
        </Link>

        <div className="z-10">
          <h2 className="text-4xl font-black text-white leading-tight mb-4">
            Join thousands<br />
            of <span style={{ color: '#c4b5fd' }}>experience</span><br />
            seekers.
          </h2>
          <p className="text-white/60 text-sm mb-8 leading-relaxed">
            Create a free account and start booking concerts, sports, theatre and more in seconds.
          </p>
          <ul className="space-y-3">
            {FEATURES.map(f => (
              <li key={f.text} className="flex items-center gap-3 text-white/80 text-sm">
                <span className="text-base">{f.emoji}</span>
                {f.text}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-white/30 text-xs z-10">No credit card required to sign up.</p>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 bg-white">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-2 font-black text-lg mb-7 lg:hidden" style={{ color: BRAND }}>
            <Ticket className="w-5 h-5" /> EventBook
          </Link>

          <h1 className="text-2xl font-black text-gray-900 mb-1">Create account</h1>
          <p className="text-sm text-gray-500 mb-6">
            Already have one?{' '}
            <Link to="/login" className="font-semibold hover:underline" style={{ color: BRAND }}>
              Sign in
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
                  {...register('password', { onChange: e => setPwValue(e.target.value) })}
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Create a password"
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

              {/* Strength bar + rules (only when user has typed) */}
              {pwValue && (
                <div className="mt-2 space-y-2">
                  {/* Bar */}
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map(i => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                          i <= strength.score ? strength.barColor : 'bg-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-semibold ${strength.textColor}`}>{strength.label}</span>
                    <div className="flex gap-3">
                      <Rule met={pwValue.length >= 6}       text="6+ chars"  />
                      <Rule met={/[A-Z]/.test(pwValue)}     text="Uppercase" />
                      <Rule met={/[0-9]/.test(pwValue)}     text="Number"    />
                    </div>
                  </div>
                </div>
              )}

              {errors.password && (
                <p className="mt-1 text-xs text-red-500" role="alert">{errors.password.message}</p>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1.5">
                Confirm password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...register('confirmPassword')}
                  id="confirmPassword"
                  type={showCfm ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Repeat your password"
                  className={`w-full pl-9 pr-10 py-2.5 rounded-xl border text-sm transition-all outline-none focus:ring-2 ${
                    errors.confirmPassword
                      ? 'border-red-300 focus:ring-red-200'
                      : 'border-gray-200 focus:border-purple-400 focus:ring-purple-100'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowCfm(v => !v)}
                  aria-label={showCfm ? 'Hide' : 'Show'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showCfm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-500" role="alert">{errors.confirmPassword.message}</p>
              )}
            </div>

            {/* Terms note */}
            <p className="text-xs text-gray-400 leading-relaxed">
              By creating an account you agree to our{' '}
              <a href="#" className="underline hover:text-gray-600">Terms of Service</a>{' '}
              and{' '}
              <a href="#" className="underline hover:text-gray-600">Privacy Policy</a>.
            </p>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-white text-sm font-bold transition-all hover:opacity-90 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: BRAND }}
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Creating account…
                </span>
              ) : (
                <>Create account <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
