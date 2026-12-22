import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Phone, KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [channel, setChannel] = useState('email'); // 'email' | 'phone'
  const [identifier, setIdentifier] = useState('');
  const [step, setStep] = useState(1); // 1 = request code, 2 = enter code + new password, 3 = done
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [devCode, setDevCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setDevCode('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { identifier, channel });
      setMessage(data.message);
      if (data.devCode) setDevCode(data.devCode);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }
    if (password !== confirmPassword) {
      return setError('Passwords do not match.');
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', {
        identifier,
        code: code.trim(),
        password,
      });
      setMessage(data.message);
      setStep(3);
      setTimeout(() => navigate('/login'), 1800);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired verification code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="bg-white border border-[#1B3022]/10 p-6 sm:p-8 shadow-sm">
        <p className="text-[11px] uppercase tracking-[0.25em] text-[#C5A880] text-center mb-2">
          Account Recovery
        </p>
        <h1 className="font-editorial text-3xl text-center text-[#1B3022] mb-2">Reset Password</h1>
        <p className="text-xs sm:text-sm text-[#6E6D68] text-center mb-6">
          {step === 1 && 'Receive a 6-digit verification code via Gmail / Email or Mobile Number.'}
          {step === 2 && `Enter the 6-digit code sent for ${identifier} and choose a new password.`}
          {step === 3 && 'Your password has been updated. You can now sign in.'}
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 text-xs mb-4">
            {error}
          </div>
        )}
        {message && (
          <div className="bg-[#EFECE6] border border-[#1B3022]/15 text-[#1B3022] p-3 text-xs mb-4">
            {message}
          </div>
        )}
        {devCode && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3 text-xs mb-4">
            Development verification code: <strong className="tracking-widest text-sm">{devCode}</strong>
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#FAF8F5] border border-[#1B3022]/10">
              <button
                type="button"
                onClick={() => {
                  setChannel('email');
                  setIdentifier('');
                  setError('');
                }}
                className={`flex items-center justify-center gap-1.5 py-2 text-xs uppercase tracking-wider transition-colors ${
                  channel === 'email' ? 'bg-[#1B3022] text-[#FAF8F5]' : 'text-[#5C665E]'
                }`}
              >
                <Mail className="w-3.5 h-3.5" /> Gmail / Email
              </button>
              <button
                type="button"
                onClick={() => {
                  setChannel('phone');
                  setIdentifier('');
                  setError('');
                }}
                className={`flex items-center justify-center gap-1.5 py-2 text-xs uppercase tracking-wider transition-colors ${
                  channel === 'phone' ? 'bg-[#1B3022] text-[#FAF8F5]' : 'text-[#5C665E]'
                }`}
              >
                <Phone className="w-3.5 h-3.5" /> Mobile Number
              </button>
            </div>

            <input
              type={channel === 'email' ? 'email' : 'tel'}
              required
              placeholder={channel === 'email' ? 'Enter your Gmail / Email' : 'Enter your Mobile Number'}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full border border-[#1B3022]/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-[#1B3022]"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#1B3022] text-[#FAF8F5] text-xs uppercase tracking-widest hover:bg-[#2C4735] disabled:opacity-60"
            >
              {loading ? 'Sending Code...' : 'Send 6-Digit Code'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-[#5C665E] mb-1">
                6-Digit Verification Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#6E6D68] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="000000"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full border border-[#1B3022]/20 pl-10 pr-4 py-3 text-base tracking-[0.35em] text-center font-medium outline-none focus:border-[#1B3022]"
                />
              </div>
            </div>

            <input
              type="password"
              required
              minLength={6}
              placeholder="New Password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#1B3022]/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-[#1B3022]"
            />

            <input
              type="password"
              required
              minLength={6}
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full border border-[#1B3022]/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-[#1B3022]"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#1B3022] text-[#FAF8F5] text-xs uppercase tracking-widest hover:bg-[#2C4735] disabled:opacity-60"
            >
              {loading ? 'Updating Password...' : 'Verify Code & Reset Password'}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setCode('');
                  setError('');
                }}
                className="inline-flex items-center gap-1 text-[#5C665E] hover:text-[#1B3022]"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Change email/mobile
              </button>
              <button
                type="button"
                onClick={handleRequestCode}
                className="text-[#1B3022] underline underline-offset-2"
              >
                Resend code
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <div className="text-center space-y-4 py-4">
            <CheckCircle2 className="w-10 h-10 text-[#1B3022] mx-auto" />
            <p className="text-sm text-[#5C665E]">Redirecting you to Sign In...</p>
            <Link
              to="/login"
              className="inline-block w-full py-3.5 bg-[#1B3022] text-[#FAF8F5] text-xs uppercase tracking-widest hover:bg-[#2C4735]"
            >
              Sign In to Your Account
            </Link>
          </div>
        )}

        <div className="mt-6 pt-4 border-t border-[#1B3022]/10 text-center">
          <Link to="/login" className="text-xs text-[#5C665E] hover:text-[#1B3022] underline underline-offset-2">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
