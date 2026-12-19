import { useState } from 'react';
import api from '../../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/auth/forgot-password', { email });
    setMessage(data.message);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <h1 className="font-editorial text-3xl text-center mb-3">Reset Password</h1>
      <p className="text-sm text-[#6E6D68] text-center mb-8">
        Enter your email address to receive a password reset link.
      </p>
      {message && <div className="bg-[#EFECE6] p-4 text-sm mb-4">{message}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          required
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
        />
        <button
          type="submit"
          className="w-full py-4 bg-[#1A1A18] text-[#FAF8F5] text-xs uppercase tracking-widest"
        >
          Send Reset Link
        </button>
      </form>
    </div>
  );
}
