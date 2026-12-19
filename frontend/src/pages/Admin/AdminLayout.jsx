import { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Boxes,
  Tag,
  Image,
  Settings,
  BarChart3,
  MessageSquare,
  Star,
  LogOut,
  Menu,
} from 'lucide-react';
import api from '../../services/api';

const NAV = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingCart },
  { label: 'Returns', to: '/admin/returns', icon: Boxes },
  { label: 'Inventory', to: '/admin/inventory', icon: Boxes },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Coupons', to: '/admin/coupons', icon: Tag },
  { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
  { label: 'Inquiries', to: '/admin/contacts', icon: MessageSquare },
  { label: 'Reviews', to: '/admin/reviews', icon: Star },
  { label: 'CMS & Banners', to: '/admin/cms', icon: Image },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [admin, setAdmin] = useState(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    api
      .get('/admin/me')
      .then(({ data }) => setAdmin(data.admin))
      .catch(() => navigate('/admin/login'));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('arrmora_admin_token');
    api.post('/admin/logout').catch(() => {});
    navigate('/admin/login');
  };

  if (!admin) return <div className="p-10 text-center text-sm">Verifying admin session...</div>;

  return (
    <div className="min-h-screen flex bg-[#F4F3EF] text-[#1A1A18]">
      <aside
        className={`bg-[#1A1A18] text-[#FAF8F5] flex flex-col transition-all duration-300 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          {!collapsed && <span className="font-editorial text-lg tracking-wider">ARRMORA</span>}
          <button onClick={() => setCollapsed(!collapsed)} className="p-2 hover:bg-white/10 rounded">
            <Menu className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 py-4 space-y-1 px-2">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded text-xs tracking-wide transition-colors ${
                  active ? 'bg-[#C5A880] text-[#1A1A18] font-medium' : 'text-white/75 hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="m-2 flex items-center gap-3 px-3 py-2.5 rounded text-xs text-white/75 hover:bg-white/10"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-black/5 px-6 flex items-center justify-between">
          <p className="text-xs uppercase tracking-widest text-[#6E6D68]">
            ARRMORA Management Console
          </p>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/" className="text-[#2C3E2D] underline">
              View Storefront
            </Link>
            <span className="font-medium">{admin.name}</span>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
