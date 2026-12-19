import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);

  const load = () => {
    api.get('/admin/orders').then(({ data }) => setOrders(data.orders || []));
  };

  useEffect(load, []);

  const updateStatus = async (id, orderStatus) => {
    await api.put(`/admin/orders/${id}/status`, { orderStatus });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-editorial text-3xl">Orders</h1>
        <a
          href="/api/v1/admin/reports/orders-csv"
          className="flex items-center gap-2 px-4 py-2 border border-[#1A1A18] text-xs uppercase tracking-widest"
        >
          <Download className="w-4 h-4" /> Export CSV
        </a>
      </div>

      <div className="bg-white border border-black/5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs uppercase text-[#6E6D68]">
              <th className="p-4">Order #</th>
              <th className="p-4">Customer</th>
              <th className="p-4">Total</th>
              <th className="p-4">Payment</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id} className="border-b border-black/5">
                <td className="p-4 font-medium">{o.orderNumber}</td>
                <td className="p-4">{o.customerSnapshot?.name}</td>
                <td className="p-4">{formatPrice(o.totalAmount)}</td>
                <td className="p-4 text-xs">
                  {o.paymentMethod} ({o.paymentStatus})
                </td>
                <td className="p-4">
                  <select
                    value={o.orderStatus}
                    onChange={(e) => updateStatus(o._id, e.target.value)}
                    className="border px-2 py-1 text-xs bg-white"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
