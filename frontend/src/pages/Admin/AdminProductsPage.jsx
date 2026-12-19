import { useEffect, useState } from 'react';
import { Plus, Trash2, Pencil, Upload } from 'lucide-react';
import api from '../../services/api';
import { formatPrice } from '../../utils/format';

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: '',
  regularPrice: '',
  sellingPrice: '',
  stock: '',
  description: '',
  imageUrl: '',
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const load = () => {
    api.get('/products?all=true&limit=50').then(({ data }) => setProducts(data.products || []));
    api.get('/categories?all=true').then(({ data }) => setCategories(data.categories || []));
  };

  useEffect(load, []);

  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      for (const f of files) fd.append('images', f);
      const { data } = await api.post('/admin/upload', fd);
      if (data.urls?.[0]) {
        setForm((prev) => ({ ...prev, imageUrl: data.urls[0] }));
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      sku: form.sku,
      category: form.category,
      regularPrice: Number(form.regularPrice),
      sellingPrice: Number(form.sellingPrice),
      stock: Number(form.stock),
      description: form.description,
      images: form.imageUrl ? [{ url: form.imageUrl, isPrimary: true }] : [],
    };
    if (editingId) {
      await api.put(`/admin/products/${editingId}`, payload);
    } else {
      await api.post('/admin/products', payload);
    }
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    load();
  };

  const startEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      sku: p.sku,
      category: p.category?._id || p.category || '',
      regularPrice: String(p.regularPrice),
      sellingPrice: String(p.sellingPrice),
      stock: String(p.stock),
      description: p.description || '',
      imageUrl: p.images?.[0]?.url || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    await api.delete(`/admin/products/${id}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-editorial text-3xl">Products</h1>
        <button
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_FORM);
            setShowForm(!showForm);
          }}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#1B3022] text-[#FAF8F5] text-xs uppercase tracking-widest"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 border border-black/5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            required
            placeholder="Product Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="border px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="SKU (e.g. ARM-005)"
            value={form.sku}
            onChange={(e) => setForm({ ...form, sku: e.target.value })}
            className="border px-3 py-2 text-sm"
          />
          <select
            required
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="border px-3 py-2 text-sm"
          >
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              required
              placeholder="Image URL or upload ->"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className="flex-1 border px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-1.5 px-3 py-2 border bg-[#EFECE6] text-xs cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? '...' : 'Upload'}</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
          <input
            required
            type="number"
            placeholder="Regular Price"
            value={form.regularPrice}
            onChange={(e) => setForm({ ...form, regularPrice: e.target.value })}
            className="border px-3 py-2 text-sm"
          />
          <input
            required
            type="number"
            placeholder="Selling Price"
            value={form.sellingPrice}
            onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
            className="border px-3 py-2 text-sm"
          />
          <input
            required
            type="number"
            placeholder="Stock"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            className="border px-3 py-2 text-sm"
          />
          <textarea
            required
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="md:col-span-2 border px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="md:col-span-2 py-3 bg-[#1B3022] text-white text-xs uppercase tracking-widest"
          >
            {editingId ? 'Update Product' : 'Save Product'}
          </button>
        </form>
      )}

      <div className="bg-white border border-black/5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs uppercase text-[#6E6D68]">
              <th className="p-4">Product</th>
              <th className="p-4">SKU</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-b border-black/5">
                <td className="p-4 font-medium">{p.name}</td>
                <td className="p-4 text-xs text-[#6E6D68]">{p.sku}</td>
                <td className="p-4">{formatPrice(p.sellingPrice)}</td>
                <td className="p-4">{p.stock}</td>
                <td className="p-4 flex gap-3">
                  <button onClick={() => startEdit(p)} className="text-[#1B3022]" aria-label="Edit">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(p._id)} className="text-red-600" aria-label="Delete">
                    <Trash2 className="w-4 h-4" />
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
