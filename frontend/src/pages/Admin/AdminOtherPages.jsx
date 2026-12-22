import { useEffect, useState } from 'react';
import { Sparkles, Plus, Trash2, Eye, EyeOff } from 'lucide-react';
import api from '../../services/api';

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', parent: '', description: '', image: '' });
  const load = () => api.get('/categories?all=true').then(({ data }) => setCategories(data.categories || []));
  useEffect(() => { load(); }, []);

  const parents = categories.filter((c) => !c.parent);
  const childrenByParent = categories.reduce((acc, c) => {
    const pid = c.parent?._id || c.parent;
    if (pid) acc[pid] = [...(acc[pid] || []), c];
    return acc;
  }, {});

  const create = async (e) => {
    e.preventDefault();
    await api.post('/admin/categories', {
      name: form.name,
      parent: form.parent || null,
      description: form.description,
      image: form.image,
    });
    setForm({ name: '', parent: '', description: '', image: '' });
    load();
  };

  const toggleVisibility = async (cat) => {
    await api.put(`/admin/categories/${cat._id}`, { isVisible: !cat.isVisible });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/admin/categories/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl text-[#1B3022]">Categories &amp; Subcategories</h1>
        <p className="text-xs text-[#6E6D68] mt-1">Create main collections or nest subcategories under any parent category.</p>
      </div>

      <form onSubmit={create} className="bg-white p-5 rounded-xl border border-black/5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <input
          required
          placeholder="Category or Subcategory Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="border rounded-lg px-3 py-2 text-sm"
        />
        <select
          value={form.parent}
          onChange={(e) => setForm({ ...form, parent: e.target.value })}
          className="border rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="">Main Category (No Parent)</option>
          {parents.map((p) => (
            <option key={p._id} value={p._id}>
              Subcategory of: {p.name}
            </option>
          ))}
        </select>
        <input
          placeholder="Short Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="border rounded-lg px-3 py-2 text-sm"
        />
        <input
          placeholder="Image URL (optional)"
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          className="border rounded-lg px-3 py-2 text-sm"
        />
        <button className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-lg bg-[#1B3022] text-white text-xs uppercase tracking-widest hover:bg-[#2C4735]">
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      <div className="bg-white rounded-xl border border-black/5 divide-y">
        {parents.map((c) => (
          <div key={c._id} className="p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {c.image && <img src={c.image} alt={c.name} className="w-10 h-10 rounded-lg object-cover bg-[#EFECE6]" />}
                <div>
                  <span className="font-medium text-sm text-[#1B3022]">{c.name}</span>
                  <span className="ml-2 text-xs text-[#6E6D68]">/{c.slug}</span>
                  {c.description && <p className="text-xs text-[#6E6D68]">{c.description}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleVisibility(c)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border text-xs hover:bg-[#FAF8F5]"
                >
                  {c.isVisible ? <Eye className="w-3.5 h-3.5 text-emerald-700" /> : <EyeOff className="w-3.5 h-3.5 text-amber-700" />}
                  {c.isVisible ? 'Visible' : 'Hidden'}
                </button>
                <button onClick={() => remove(c._id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Subcategories */}
            {(childrenByParent[c._id] || []).length > 0 && (
              <div className="ml-6 pl-4 border-l-2 border-[#C5A880]/40 space-y-2">
                {childrenByParent[c._id].map((sub) => (
                  <div key={sub._id} className="flex items-center justify-between text-xs bg-[#FAF8F5] px-3 py-2 rounded-lg">
                    <div>
                      <span className="font-medium text-[#1B3022]">↳ {sub.name}</span>
                      <span className="ml-2 text-[#6E6D68]">/{sub.slug}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => toggleVisibility(sub)} className="underline">
                        {sub.isVisible ? 'Visible' : 'Hidden'}
                      </button>
                      <button onClick={() => remove(sub._id)} className="text-red-600">
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminInventoryPage() {
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [adjustQty, setAdjustQty] = useState({});
  const [adjustNote, setAdjustNote] = useState({});

  const load = () => {
    api.get('/products?all=true&limit=100').then(({ data }) => setProducts(data.products || [])).catch(() => {});
    api.get('/admin/inventory/logs').then(({ data }) => setLogs(data.logs || [])).catch(() => {});
  };

  useEffect(load, []);

  const handleAdjust = async (productId, delta) => {
    const qty = Number(delta ?? adjustQty[productId] ?? 0);
    if (!qty) return;
    await api.post('/admin/inventory/adjust', {
      productId,
      quantityChange: qty,
      note: adjustNote[productId] || 'Manual stock adjustment',
    });
    setAdjustQty((prev) => ({ ...prev, [productId]: '' }));
    setAdjustNote((prev) => ({ ...prev, [productId]: '' }));
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-editorial text-3xl text-[#1B3022]">Inventory &amp; Stock Control</h1>
        <p className="text-xs text-[#6E6D68] mt-1">Monitor live product stock levels, restock low items, and audit movement history.</p>
      </div>

      {/* Live Product Stock Table */}
      <div className="bg-white rounded-xl border border-black/5 overflow-x-auto shadow-xs">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs uppercase text-[#6E6D68] bg-[#FAF8F5]">
              <th className="p-4">Product</th>
              <th className="p-4">SKU</th>
              <th className="p-4">Current Stock</th>
              <th className="p-4">Quick Adjust (+ / -)</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-b border-black/5">
                <td className="p-4 font-medium">{p.name}</td>
                <td className="p-4 text-xs text-[#6E6D68]">{p.sku}</td>
                <td className="p-4">
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      p.stock === 0
                        ? 'bg-red-100 text-red-700'
                        : p.stock <= 5
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {p.stock === 0 ? 'Out of stock' : `${p.stock} in stock`}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleAdjust(p._id, 10)}
                      className="px-2.5 py-1 rounded border text-xs hover:bg-[#1B3022] hover:text-white"
                    >
                      +10
                    </button>
                    <input
                      type="number"
                      placeholder="± Qty"
                      value={adjustQty[p._id] || ''}
                      onChange={(e) => setAdjustQty({ ...adjustQty, [p._id]: e.target.value })}
                      className="w-20 border rounded px-2 py-1 text-xs"
                    />
                    <input
                      placeholder="Reason"
                      value={adjustNote[p._id] || ''}
                      onChange={(e) => setAdjustNote({ ...adjustNote, [p._id]: e.target.value })}
                      className="w-32 border rounded px-2 py-1 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleAdjust(p._id)}
                      className="px-3 py-1 rounded bg-[#1B3022] text-white text-xs"
                    >
                      Apply
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-3">
        <h2 className="font-editorial text-2xl text-[#1B3022]">Inventory Movement History</h2>
        <div className="bg-white rounded-xl border border-black/5 overflow-x-auto shadow-xs">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b text-xs uppercase text-[#6E6D68] bg-[#FAF8F5]">
                <th className="p-4">SKU</th>
                <th className="p-4">Type</th>
                <th className="p-4">Change</th>
                <th className="p-4">New Stock</th>
                <th className="p-4">Note</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l._id} className="border-b border-black/5">
                  <td className="p-4 font-medium">{l.sku}</td>
                  <td className="p-4 text-xs">{l.type}</td>
                  <td className={`p-4 font-medium ${l.quantityChange >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                    {l.quantityChange >= 0 ? `+${l.quantityChange}` : l.quantityChange}
                  </td>
                  <td className="p-4">{l.newStock}</td>
                  <td className="p-4 text-xs text-[#6E6D68]">{l.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const load = () => api.get('/admin/customers').then(({ data }) => setCustomers(data.customers || []));
  useEffect(() => { load(); }, []);

  const toggle = async (id) => {
    await api.put(`/admin/customers/${id}/toggle`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-3xl">Customers</h1>
      <div className="bg-white border border-black/5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs uppercase text-[#6E6D68]">
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id} className="border-b border-black/5">
                <td className="p-4 font-medium">{c.name}</td>
                <td className="p-4">{c.email}</td>
                <td className="p-4">{c.isActive ? 'Active' : 'Disabled'}</td>
                <td className="p-4">
                  <button onClick={() => toggle(c._id)} className="text-xs underline">
                    {c.isActive ? 'Disable' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminCouponsPage() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({
    code: '',
    type: 'percentage',
    value: '',
    minOrderAmount: '',
    maxDiscountAmount: '',
    usageLimit: '',
    expiresAt: '',
  });
  const load = () => api.get('/admin/coupons').then(({ data }) => setCoupons(data.coupons || []));
  useEffect(() => { load(); }, []);

  const generateCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let suffix = '';
    for (let i = 0; i < 6; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
    setForm((prev) => ({ ...prev, code: `ARRMORA-${suffix}` }));
  };

  const create = async (e) => {
    e.preventDefault();
    await api.post('/admin/coupons', {
      code: form.code.toUpperCase(),
      type: form.type,
      value: Number(form.value || 0),
      minOrderAmount: Number(form.minOrderAmount || 0),
      ...(form.maxDiscountAmount && { maxDiscountAmount: Number(form.maxDiscountAmount) }),
      ...(form.usageLimit && { usageLimit: Number(form.usageLimit) }),
      expiresAt: form.expiresAt
        ? new Date(form.expiresAt).toISOString()
        : new Date(Date.now() + 90 * 86400000).toISOString(),
    });
    setForm({
      code: '',
      type: 'percentage',
      value: '',
      minOrderAmount: '',
      maxDiscountAmount: '',
      usageLimit: '',
      expiresAt: '',
    });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/admin/coupons/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-editorial text-3xl text-[#1B3022]">Coupons &amp; Promo Generator</h1>
        <p className="text-xs text-[#6E6D68] mt-1">Generate discount codes, set minimum order thresholds, usage caps, and expiry dates.</p>
      </div>
      <form onSubmit={create} className="bg-white p-5 rounded-xl border border-black/5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="flex gap-1.5">
            <input
              required
              placeholder="Code (e.g. SAVE15)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              className="flex-1 border rounded-lg px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={generateCode}
              title="Generate Random Code"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-[#C5A880] text-xs font-medium text-[#1B3022] hover:bg-[#FAF8F5]"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C5A880]" /> Generate
            </button>
          </div>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="border rounded-lg px-3 py-2 text-sm bg-white">
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (₹)</option>
            <option value="free_shipping">Free Shipping</option>
          </select>
          <input required type="number" placeholder="Discount Value" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
          <input type="number" placeholder="Min Order (₹)" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input type="number" placeholder="Max Discount Cap (₹, optional)" value={form.maxDiscountAmount} onChange={(e) => setForm({ ...form, maxDiscountAmount: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
          <input type="number" placeholder="Usage Limit (optional)" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
          <input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
          <button className="px-4 py-2 rounded-lg bg-[#1B3022] text-white text-xs uppercase tracking-widest hover:bg-[#2C4735]">
            Create Coupon
          </button>
        </div>
      </form>
      <div className="bg-white rounded-xl border border-black/5 overflow-x-auto shadow-xs">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs uppercase text-[#6E6D68] bg-[#FAF8F5]">
              <th className="p-4">Code</th>
              <th className="p-4">Discount</th>
              <th className="p-4">Min Order</th>
              <th className="p-4">Usage</th>
              <th className="p-4">Expires</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => {
              const expired = new Date(c.expiresAt) < new Date();
              return (
                <tr key={c._id} className="border-b border-black/5">
                  <td className="p-4 font-semibold text-[#1B3022]">{c.code}</td>
                  <td className="p-4 text-xs">
                    {c.type === 'percentage' ? `${c.value}% OFF` : c.type === 'fixed' ? `₹${c.value} OFF` : 'Free Shipping'}
                  </td>
                  <td className="p-4 text-xs">₹{c.minOrderAmount || 0}</td>
                  <td className="p-4 text-xs">{c.usedCount || 0} / {c.usageLimit ?? '∞'}</td>
                  <td className="p-4 text-xs">
                    <span className={`px-2 py-0.5 rounded-full ${expired ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'}`}>
                      {expired ? 'Expired' : new Date(c.expiresAt).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => remove(c._id)} className="text-xs text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminCmsPage() {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState({ title: '', subtitle: '', placement: 'hero', imageUrl: '/images/arrmora_2_full_animation.webp' });
  const load = () => api.get('/admin/banners').then(({ data }) => setBanners(data.banners || []));
  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    await api.post('/admin/banners', form);
    setForm({ title: '', subtitle: '', placement: 'hero', imageUrl: '/images/arrmora_2_full_animation.webp' });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/admin/banners/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-3xl">CMS & Banners</h1>
      <form onSubmit={save} className="bg-white p-4 border border-black/5 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input required placeholder="Banner Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="border px-3 py-2 text-sm" />
        <input placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="border px-3 py-2 text-sm" />
        <select value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })} className="border px-3 py-2 text-sm">
          <option value="hero">Hero</option>
          <option value="promo_top">Promo Top</option>
          <option value="editorial">Editorial</option>
        </select>
        <button className="px-4 py-2 bg-[#1B3022] text-white text-xs uppercase tracking-widest">Save Banner</button>
      </form>
      <div className="bg-white border border-black/5 divide-y">
        {banners.map((b) => (
          <div key={b._id} className="p-4 flex justify-between items-center text-sm">
            <div>
              <span className="font-medium">{b.title}</span>
              <span className="ml-3 text-xs uppercase text-[#6E6D68]">{b.placement}</span>
            </div>
            <button onClick={() => remove(b._id)} className="text-xs text-red-600">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminReturnsPage() {
  const [returns, setReturns] = useState([]);
  const load = () => api.get('/admin/returns').then(({ data }) => setReturns(data.returns || []));
  useEffect(() => { load(); }, []);

  const update = async (id, status) => {
    await api.put(`/admin/returns/${id}`, { status });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-3xl">Return & Refund Requests</h1>
      <div className="bg-white border border-black/5 divide-y">
        {returns.length === 0 ? (
          <p className="p-6 text-sm text-[#6E6D68]">No return requests.</p>
        ) : (
          returns.map((r) => (
            <div key={r._id} className="p-4 flex flex-wrap justify-between items-center gap-4 text-sm">
              <div>
                <p className="font-medium">Order {r.order?.orderNumber} · {r.user?.name}</p>
                <p className="text-xs text-[#6E6D68]">{r.reason}</p>
              </div>
              <select
                value={r.status}
                onChange={(e) => update(r._id, e.target.value)}
                className="border px-2 py-1 text-xs bg-white"
              >
                {['Requested', 'Approved', 'Rejected', 'PickedUp', 'Refunded'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const [settings, setSettings] = useState(null);
  const [saved, setSaved] = useState('');

  useEffect(() => {
    api.get('/admin/settings').then(({ data }) => setSettings(data.settings));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    await api.put('/admin/settings', settings);
    setSaved('Settings saved.');
  };

  if (!settings) return null;

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="font-editorial text-3xl">Store Settings</h1>
      {saved && <p className="text-xs text-[#2C3E2D]">{saved}</p>}
      <form onSubmit={save} className="bg-white p-6 border border-black/5 space-y-4">
        <input
          value={settings.businessName || ''}
          onChange={(e) => setSettings({ ...settings, businessName: e.target.value })}
          placeholder="Business Name"
          className="w-full border px-3 py-2 text-sm"
        />
        <input
          value={settings.announcementText || ''}
          onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
          placeholder="Announcement Bar Text"
          className="w-full border px-3 py-2 text-sm"
        />
        <input
          value={settings.email || ''}
          onChange={(e) => setSettings({ ...settings, email: e.target.value })}
          placeholder="Contact Email"
          className="w-full border px-3 py-2 text-sm"
        />
        <button className="px-6 py-3 bg-[#1A1A18] text-white text-xs uppercase tracking-widest">
          Save Settings
        </button>
      </form>
    </div>
  );
}

export function AdminReportsPage() {
  const [period, setPeriod] = useState('monthly');
  const [report, setReport] = useState(null);

  useEffect(() => {
    api.get(`/admin/reports?period=${period}`).then(({ data }) => setReport(data));
  }, [period]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-editorial text-3xl">Sales & Performance Reports</h1>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="border px-3 py-2 text-xs uppercase bg-white"
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </select>
      </div>

      {report && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 border border-black/5">
            <h2 className="font-editorial text-xl mb-4">Revenue by {period}</h2>
            <div className="divide-y text-sm">
              {report.salesByPeriod?.map((r) => (
                <div key={r._id} className="py-2.5 flex justify-between">
                  <span>{r._id}</span>
                  <span>
                    {r.orders} orders · ₹{r.revenue}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 border border-black/5">
            <h2 className="font-editorial text-xl mb-4">Payment Breakdown</h2>
            <div className="divide-y text-sm">
              {report.paymentBreakdown?.map((p) => (
                <div key={p._id} className="py-2.5 flex justify-between">
                  <span>{p._id}</span>
                  <span>
                    {p.count} orders · ₹{p.total}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminContactsPage() {
  const [inquiries, setInquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const load = () => {
    api
      .get('/admin/contacts', { params: { status: statusFilter, search } })
      .then(({ data }) => setInquiries(data.inquiries || []))
      .catch(() => {});
  };

  useEffect(load, [statusFilter]);

  const updateStatus = async (id, status) => {
    await api.put(`/admin/contacts/${id}`, { status });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/admin/contacts/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-editorial text-3xl">Contact Inquiries</h1>
        <div className="flex gap-2">
          <input
            placeholder="Search name, email, subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            className="border px-3 py-2 text-xs bg-white outline-none"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border px-3 py-2 text-xs uppercase bg-white"
          >
            <option value="">All Status</option>
            <option value="New">New</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {inquiries.length === 0 ? (
          <div className="bg-white p-8 text-center text-sm text-[#6E6D68] border border-black/5">
            No contact inquiries found.
          </div>
        ) : (
          inquiries.map((inq) => (
            <div key={inq._id} className="bg-white p-5 border border-black/5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-sm">{inq.subject}</h3>
                  <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#EFECE6] text-[#1B3022]">
                    {inq.status}
                  </span>
                </div>
                <p className="text-xs text-[#6E6D68]">
                  {inq.name} · {inq.email} · {new Date(inq.createdAt).toLocaleString()}
                </p>
                <p className="text-sm text-[#1A1A18] pt-1">{inq.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={inq.status}
                  onChange={(e) => updateStatus(inq._id, e.target.value)}
                  className="border px-2.5 py-1.5 text-xs bg-white"
                >
                  <option value="New">New</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
                <button
                  onClick={() => remove(inq._id)}
                  className="px-3 py-1.5 border border-red-200 text-red-700 text-xs hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}


export function AdminReviewsPage() {
  const [reviews, setReviews] = useState([]);

  const load = () => {
    api.get('/admin/reviews').then(({ data }) => setReviews(data.reviews || [])).catch(() => {});
  };

  useEffect(load, []);

  const toggle = async (id) => {
    await api.put(`/admin/reviews/${id}/toggle`);
    load();
  };

  const remove = async (id) => {
    await api.delete(`/admin/reviews/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-editorial text-3xl">Product Reviews Moderation</h1>
      <div className="space-y-3">
        {reviews.length === 0 ? (
          <div className="bg-white p-8 text-center text-sm text-[#6E6D68] border border-black/5">
            No product reviews yet.
          </div>
        ) : (
          reviews.map((rev) => (
            <div key={rev._id} className="bg-white p-5 border border-black/5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-medium text-sm">{rev.product?.name || 'Product'}</h3>
                  <span className="text-xs text-[#C5A880] font-semibold">{rev.rating} ★</span>
                  <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 ${rev.isApproved ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                    {rev.isApproved ? 'Approved' : 'Hidden'}
                  </span>
                  {rev.isVerifiedPurchase && (
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 bg-[#EFECE6] text-[#1B3022]">
                      Verified Buyer
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#6E6D68]">
                  {rev.user?.name || 'Customer'} ({rev.user?.email || ''}) · {new Date(rev.createdAt).toLocaleDateString()}
                </p>
                <p className="text-sm text-[#1A1A18] pt-1">{rev.comment}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => toggle(rev._id)}
                  className="px-3 py-1.5 border text-xs hover:bg-[#FAF8F5]"
                >
                  {rev.isApproved ? 'Hide' : 'Approve'}
                </button>
                <button
                  onClick={() => remove(rev._id)}
                  className="px-3 py-1.5 border border-red-200 text-red-700 text-xs hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
