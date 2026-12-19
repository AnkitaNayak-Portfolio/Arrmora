import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { loginCustomer } from '../../store/authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(loginCustomer(form));
    if (res.meta.requestStatus === 'fulfilled') {
      navigate('/account');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <h1 className="font-editorial text-4xl text-center mb-2">Welcome Back</h1>
      <p className="text-sm text-[#6E6D68] text-center mb-8">Sign in to your ARRMORA account</p>
      {error && <div className="bg-red-50 text-red-700 p-3 text-xs mb-4">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          required
          placeholder="Email Address"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
        />
        <input
          type="password"
          required
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-[#1A1A18] text-[#FAF8F5] text-xs uppercase tracking-widest hover:bg-[#2C3E2D]"
        >
          {loading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>
      <div className="flex justify-between text-xs text-[#6E6D68] mt-6">
        <Link to="/forgot-password" className="hover:text-[#1A1A18]">
          Forgot Password?
        </Link>
        <Link to="/register" className="hover:text-[#1A1A18]">
          Create Account
        </Link>
      </div>
    </div>
  );
}
