import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from '../components/auth/AuthLayout';
import OtpInput from '../components/auth/OtpInput';
import { authService } from '../services/authService';
import { useAuth } from '../context/AuthContext';

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setSession } = useAuth();

  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!email || otp.length !== 6) {
      toast.error('Please enter your email and 6-digit OTP.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authService.verifyEmail({ email, otp });
      setSession(res.data.token, res.data.user, true);
      toast.success('Email verified! Welcome to TalkSync AI.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      toast.error('Enter your email address first.');
      return;
    }
    setResending(true);
    try {
      const res = await authService.resendOtp({ email, purpose: 'register' });
      toast.success(res.message || 'New OTP sent!');
      setCooldown(60);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the 6-digit code sent to your inbox (valid for 10 minutes)"
    >
      <form onSubmit={handleVerify} className="space-y-5">
        {!location.state?.email && (
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="you@example.com"
            />
          </div>
        )}

        {location.state?.email && (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Code sent to <strong className="text-slate-900 dark:text-white">{email}</strong>
          </p>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Verification code
          </label>
          <OtpInput value={otp} onChange={setOtp} />
        </div>

        <button
          type="submit"
          disabled={submitting || otp.length !== 6}
          className="w-full py-2.5 rounded-lg bg-[#1a73e8] text-white font-medium hover:bg-[#1557b0] disabled:opacity-60 transition-colors"
        >
          {submitting ? 'Verifying...' : 'Verify & Create Account'}
        </button>

        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={handleResend}
            disabled={resending || cooldown > 0}
            className="font-medium text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50"
          >
            {cooldown > 0 ? `Resend OTP in ${cooldown}s` : resending ? 'Sending...' : 'Resend OTP'}
          </button>
          <Link to="/register" className="text-slate-500 hover:underline">
            Change email
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
