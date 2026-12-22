import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Package,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Tag,
} from 'lucide-react';
import api from '../../services/api';
import { formatPrice } from '../../utils/format';

const STATUS_STYLE = {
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

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then((res) => setData(res.data)).catch(() => {});
  }, []);

  if (!data) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="h-24 bg-white border border-black/5 rounded-xl" />
        ))}
      </div>
    );
  }

  const { stats, monthlyRevenue, recentOrders, lowStockProducts, topSellingProducts = [] } = data;
  const cards = [
    { label: 'Total Revenue', value: formatPrice(stats.revenue), icon: IndianRupee, accent: 'bg-emerald-50 text-emerald-700' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, accent: 'bg-blue-50 text-blue-700' },
    { label: 'Customers', value: stats.totalCustomers, icon: Users, accent: 'bg-violet-50 text-violet-700' },
    { label: 'Products', value: stats.totalProducts, icon: Package, accent: 'bg-amber-50 text-amber-700' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock, accent: 'bg-orange-50 text-orange-700' },
    { label: 'Processing', value: stats.processingOrders, icon: Truck, accent: 'bg-sky-50 text-sky-700' },
    { label: 'Delivered', value: stats.deliveredOrders, icon: CheckCircle2, accent: 'bg-green-50 text-green-700' },
    { label: 'Cancelled', value: stats.cancelledOrders, icon: XCircle, accent: 'bg-red-50 text-red-700' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl text-[#1B3022]">Dashboard Overview</h1>
          <p className="text-xs text-[#6E6D68] mt-1">Real-time store revenue, fulfillment, and stock health.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/orders" className="px-4 py-2 rounded-lg bg-[#1B3022] text-white text-xs uppercase tracking-wider hover:bg-[#2C4735]">
            Manage Orders
          </Link>
          <Link to="/admin/coupons" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#1B3022]/20 bg-white text-xs uppercase tracking-wider hover:border-[#1B3022]">
            <Tag className="w-3.5 h-3.5" /> Generate Coupon
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white p-5 rounded-xl border border-black/5 shadow-xs flex items-start justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#6E6D68]">{c.label}</p>
                <p className="text-2xl font-semibold mt-2 text-[#1A1A18]">{c.value}</p>
              </div>
              <span className={`p-2.5 rounded-lg ${c.accent}`}>
                <Icon className="w-4 h-4" />
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-black/5 shadow-xs">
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
                  stroke="#1B3022"
                  fill="#C5A880"
                  fillOpacity={0.35}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-black/5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-editorial text-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" /> Low Stock Alerts
              </h2>
              <Link to="/admin/inventory" className="text-xs text-[#1B3022] underline">
                Restock
              </Link>
            </div>
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-[#6E6D68]">All products are well stocked.</p>
            ) : (
              <div className="space-y-3">
                {lowStockProducts.map((p) => (
                  <div key={p._id} className="flex justify-between items-center text-sm border-b border-black/5 pb-2">
                    <span className="truncate pr-2">{p.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>
                      {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-black/5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-editorial text-xl">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs uppercase tracking-wider flex items-center gap-1 text-[#1B3022] hover:underline">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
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
                    <td className="py-3">
                      <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${STATUS_STYLE[o.orderStatus] || 'bg-stone-100 text-stone-700'}`}>
                        {o.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-black/5 shadow-xs">
          <h2 className="font-editorial text-xl mb-4">Top Selling Formulations</h2>
          {topSellingProducts.length === 0 ? (
            <p className="text-xs text-[#6E6D68]">No sales recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {topSellingProducts.map((p, idx) => (
                <div key={p._id} className="flex items-center justify-between text-sm border-b border-black/5 pb-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#EFECE6] text-[#1B3022] text-xs font-semibold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="truncate">{p.name}</span>
                  </div>
                  <span className="text-xs font-semibold text-[#1B3022] shrink-0">{p.soldCount} sold</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
