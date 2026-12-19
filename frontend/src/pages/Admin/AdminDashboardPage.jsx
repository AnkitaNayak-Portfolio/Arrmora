import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';
import { formatPrice } from '../../utils/format';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then((res) => setData(res.data)).catch(() => {});
  }, []);

  if (!data) return <div className="text-sm text-[#6E6D68]">Loading live analytics...</div>;

  const { stats, monthlyRevenue, recentOrders, lowStockProducts } = data;
  const cards = [
    { label: 'Total Revenue', value: formatPrice(stats.revenue) },
    { label: 'Total Orders', value: stats.totalOrders },
    { label: 'Customers', value: stats.totalCustomers },
    { label: 'Products', value: stats.totalProducts },
    { label: 'Pending Orders', value: stats.pendingOrders },
    { label: 'Processing', value: stats.processingOrders },
    { label: 'Delivered', value: stats.deliveredOrders },
    { label: 'Cancelled', value: stats.cancelledOrders },
  ];

  return (
    <div className="space-y-8">
      <h1 className="font-editorial text-3xl">Dashboard Overview</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white p-5 border border-black/5">
            <p className="text-xs uppercase tracking-wider text-[#6E6D68]">{c.label}</p>
            <p className="text-2xl font-semibold mt-2">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 border border-black/5">
          <h2 className="font-editorial text-xl mb-4">Monthly Revenue</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2C3E2D"
                  fill="#C5A880"
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 border border-black/5">
          <h2 className="font-editorial text-xl mb-4">Low Stock Alerts</h2>
          {lowStockProducts.length === 0 ? (
            <p className="text-xs text-[#6E6D68]">All products are well stocked.</p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((p) => (
                <div key={p._id} className="flex justify-between text-sm border-b border-black/5 pb-2">
                  <span className="truncate pr-2">{p.name}</span>
                  <span className="text-red-600 font-medium">{p.stock} left</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white p-6 border border-black/5">
        <h2 className="font-editorial text-xl mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/10 text-xs uppercase text-[#6E6D68]">
                <th className="py-2">Order #</th>
                <th className="py-2">Customer</th>
                <th className="py-2">Total</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o._id} className="border-b border-black/5">
                  <td className="py-3 font-medium">{o.orderNumber}</td>
                  <td className="py-3">{o.customerSnapshot?.name}</td>
                  <td className="py-3">{formatPrice(o.totalAmount)}</td>
                  <td className="py-3">{o.orderStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
