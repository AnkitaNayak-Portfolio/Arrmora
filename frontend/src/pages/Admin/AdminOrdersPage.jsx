import { useEffect, useState } from 'react';
import { Download, Search, Truck, Package, X, MapPin } from 'lucide-react';
import api from '../../services/api';
import { formatPrice } from '../../utils/format';

const STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Return Requested',
  'Returned',
  'Refunded',
];

const STATUS_BADGE = {
  Pending: 'bg-amber-100 text-amber-800',
  Confirmed: 'bg-blue-100 text-blue-800',
  Processing: 'bg-indigo-100 text-indigo-800',
  Packed: 'bg-purple-100 text-purple-800',
  Shipped: 'bg-sky-100 text-sky-800',
  'Out for Delivery': 'bg-cyan-100 text-cyan-800',
  Delivered: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-red-100 text-red-700',
  'Return Requested': 'bg-orange-100 text-orange-800',
  Returned: 'bg-stone-200 text-stone-800',
  Refunded: 'bg-rose-100 text-rose-800',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [shipForm, setShipForm] = useState({
    orderStatus: 'Pending',
    courierName: '',
    trackingNumber: '',
    trackingUrl: '',
    note: '',
  });
  const [saving, setSaving] = useState(false);

  const load = () => {
    api
      .get('/admin/orders', { params: { status: statusFilter, search, limit: 50 } })
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {});
  };

  useEffect(load, [statusFilter]);

  const openOrder = (order) => {
    setSelected(order);
    setShipForm({
      orderStatus: order.orderStatus,
      courierName: order.courier?.name || '',
      trackingNumber: order.courier?.trackingNumber || '',
      trackingUrl: order.courier?.trackingUrl || '',
      note: '',
    });
  };

  const quickStatus = async (id, orderStatus) => {
    await api.put(`/admin/orders/${id}/status`, { orderStatus });
    load();
  };

  const saveShipment = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await api.put(`/admin/orders/${selected._id}/status`, {
        orderStatus: shipForm.orderStatus,
        note: shipForm.note,
        courier: {
          name: shipForm.courierName,
          trackingNumber: shipForm.trackingNumber,
          trackingUrl: shipForm.trackingUrl,
        },
      });
      setSelected(null);
      load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl text-[#1B3022]">Orders &amp; Shipments</h1>
          <p className="text-xs text-[#6E6D68] mt-1">Inspect customer items, update shipment status, and assign courier tracking.</p>
        </div>
        <a
          href="/api/v1/admin/reports/orders-csv"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#1B3022] text-xs uppercase tracking-widest hover:bg-[#1B3022] hover:text-white transition-colors"
        >
          <Download className="w-4 h-4" /> Export CSV
        </a>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-black/5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-[#6E6D68] absolute left-3 top-2.5" />
          <input
            placeholder="Search order #, customer name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && load()}
            className="w-full border pl-9 pr-3 py-2 text-xs rounded-lg outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border px-3 py-2 text-xs rounded-lg bg-white uppercase"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={load}
          className="px-4 py-2 rounded-lg bg-[#1B3022] text-white text-xs uppercase tracking-wider"
        >
          Search
        </button>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-black/5 overflow-x-auto shadow-xs">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs uppercase text-[#6E6D68] bg-[#FAF8F5]">
              <th className="p-4">Order #</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Items Ordered</th>
              <th className="p-4">Total</th>
              <th className="p-4">Shipment</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Details</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-sm text-[#6E6D68]">No orders found.</td>
              </tr>
            ) : (
              orders.map((o) => (
                <tr key={o._id} className="border-b border-black/5 hover:bg-[#FAF8F5]/60">
                  <td className="p-4">
                    <p className="font-medium text-[#1B3022]">{o.orderNumber}</p>
                    <p className="text-[11px] text-[#6E6D68]">{new Date(o.createdAt).toLocaleDateString()}</p>
                  </td>
                  <td className="p-4">
                    <p className="font-medium">{o.customerSnapshot?.name}</p>
                    <p className="text-xs text-[#6E6D68]">{o.customerSnapshot?.email}</p>
                  </td>
                  <td className="p-4 text-xs max-w-[240px]">
                    <p className="font-medium text-[#1B3022]">{o.items?.length || 0} item(s)</p>
                    <p className="text-[#6E6D68] truncate">
                      {(o.items || []).map((it) => `${it.nameSnapshot} ×${it.quantity}`).join(', ')}
                    </p>
                  </td>
                  <td className="p-4">
                    <p className="font-medium">{formatPrice(o.totalAmount)}</p>
                    <p className="text-[11px] text-[#6E6D68]">{o.paymentMethod} ({o.paymentStatus})</p>
                  </td>
                  <td className="p-4 text-xs">
                    {o.courier?.trackingNumber ? (
                      <div>
                        <p className="font-medium">{o.courier.name || 'Courier'}</p>
                        <p className="text-[#6E6D68]">{o.courier.trackingNumber}</p>
                      </div>
                    ) : (
                      <span className="text-[#6E6D68]">Not assigned</span>
                    )}
                  </td>
                  <td className="p-4">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => quickStatus(o._id, e.target.value)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium border-0 cursor-pointer ${STATUS_BADGE[o.orderStatus] || 'bg-stone-100'}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-white text-[#1A1A18]">
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => openOrder(o)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#1B3022]/20 text-xs hover:bg-[#1B3022] hover:text-white transition-colors"
                    >
                      <Truck className="w-3.5 h-3.5" /> Manage
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Order & Shipment Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#C5A880]">Order &amp; Shipment</p>
                <h2 className="font-editorial text-2xl">{selected.orderNumber}</h2>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-full hover:bg-[#EFECE6]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Ordered Items */}
            <div className="space-y-3">
              <h3 className="text-xs uppercase tracking-wider text-[#6E6D68] flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" /> Items Ordered
              </h3>
              <div className="divide-y border rounded-xl">
                {(selected.items || []).map((it, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-3">
                      <img
                        src={it.imageSnapshot || '/images/arrmora-logo.jpg'}
                        alt={it.nameSnapshot}
                        className="w-12 h-14 object-cover rounded bg-[#EFECE6]"
                      />
                      <div>
                        <p className="font-medium">{it.nameSnapshot}</p>
                        <p className="text-xs text-[#6E6D68]">
                          SKU: {it.skuSnapshot} {it.size ? `· ${it.size}` : ''} · Qty: {it.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-medium">{formatPrice(it.lineTotal)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Address */}
            <div className="bg-[#FAF8F5] p-4 rounded-xl text-xs space-y-1">
              <p className="uppercase tracking-wider text-[#6E6D68] flex items-center gap-1 font-medium">
                <MapPin className="w-3.5 h-3.5" /> Delivery Address
              </p>
              <p className="font-medium text-sm text-[#1B3022]">{selected.deliveryAddressSnapshot?.fullName}</p>
              <p>
                {selected.deliveryAddressSnapshot?.addressLine1}, {selected.deliveryAddressSnapshot?.city},{' '}
                {selected.deliveryAddressSnapshot?.state} — {selected.deliveryAddressSnapshot?.postalCode}
              </p>
              <p className="text-[#6E6D68]">Phone: {selected.deliveryAddressSnapshot?.phone}</p>
            </div>

            {/* Update Shipment & Status */}
            <form onSubmit={saveShipment} className="space-y-4 border-t pt-4">
              <h3 className="text-xs uppercase tracking-wider text-[#6E6D68]">Update Shipment &amp; Tracking</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={shipForm.orderStatus}
                  onChange={(e) => setShipForm({ ...shipForm, orderStatus: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm bg-white"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <input
                  placeholder="Courier (e.g. BlueDart, Delhivery)"
                  value={shipForm.courierName}
                  onChange={(e) => setShipForm({ ...shipForm, courierName: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm"
                />
                <input
                  placeholder="Tracking Number"
                  value={shipForm.trackingNumber}
                  onChange={(e) => setShipForm({ ...shipForm, trackingNumber: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm"
                />
                <input
                  placeholder="Tracking URL (optional)"
                  value={shipForm.trackingUrl}
                  onChange={(e) => setShipForm({ ...shipForm, trackingUrl: e.target.value })}
                  className="border rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <input
                placeholder="Status note for customer timeline (optional)"
                value={shipForm.note}
                onChange={(e) => setShipForm({ ...shipForm, note: e.target.value })}
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setSelected(null)} className="px-4 py-2 border rounded-lg text-xs uppercase">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-[#1B3022] text-white rounded-lg text-xs uppercase tracking-widest hover:bg-[#2C4735]"
                >
                  {saving ? 'Saving...' : 'Save Shipment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
