import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/admin/login', form);
      localStorage.setItem('arrmora_admin_token', data.token);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1A1A18] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-[#FAF8F5] p-8 sm:p-10 space-y-6">
        <div className="text-center">
          <img src="/images/arrmora-logo.jpg" alt="ARRMORA" className="h-14 mx-auto mb-4" />
          <h1 className="font-editorial text-2xl">Admin Console</h1>
          <p className="text-xs text-[#6E6D68] mt-1">Authorized ARRMORA Administrators Only</p>
        </div>
        {error && <div className="bg-red-50 text-red-700 p-3 text-xs">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            required
            placeholder="Admin Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-[#1A1A18]/20 px-4 py-3 text-sm outline-none"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border border-[#1A1A18]/20 px-4 py-3 text-sm outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#1A1A18] text-[#FAF8F5] text-xs uppercase tracking-widest hover:bg-[#2C3E2D]"
          >
            {loading ? 'Authenticating...' : 'Sign In to Console'}
          </button>
        </form>
      </div>
    </div>
  );
}
