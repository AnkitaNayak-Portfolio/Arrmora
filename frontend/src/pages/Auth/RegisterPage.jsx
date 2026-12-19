import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { registerCustomer } from '../../store/authSlice';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(registerCustomer(form));
    if (res.meta.requestStatus === 'fulfilled') {
      navigate('/account');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <h1 className="font-editorial text-4xl text-center mb-2">Join ARRMORA</h1>
      <p className="text-sm text-[#6E6D68] text-center mb-8">Create your private client account</p>
      {error && <div className="bg-red-50 text-red-700 p-3 text-xs mb-4">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          required
          placeholder="Full Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
        />
        <input
          type="email"
          required
          placeholder="Email Address"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
        />
        <input
          placeholder="Mobile Number"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="w-full border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
        />
        <input
          type="password"
          required
          minLength={6}
          placeholder="Password (min 6 characters)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full border border-[#1A1A18]/20 bg-transparent px-4 py-3 text-sm outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 bg-[#1A1A18] text-[#FAF8F5] text-xs uppercase tracking-widest hover:bg-[#2C3E2D]"
        >
          {loading ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>
      <p className="text-xs text-center text-[#6E6D68] mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-[#1A1A18] underline">
          Sign In
        </Link>
      </p>
    </div>
  );
}
