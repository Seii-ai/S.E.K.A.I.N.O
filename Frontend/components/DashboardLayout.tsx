import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, ShoppingBag, BarChart3,
  HelpCircle, LogOut, ChevronLeft, MessageCircle,
  Store, Users, Tags, User as UserIcon, Menu
} from 'lucide-react';
import { User, UserRole } from '../types';

interface DashboardLayoutProps {
  user: User;
  onLogout: () => void;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ user, onLogout }) => {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const adminMenu = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'Sellers', path: '/admin/sellers', icon: <Store size={20} /> },
    { name: 'Customers', path: '/admin/customers', icon: <Users size={20} /> },
    { name: 'Kategori', path: '/admin/categories', icon: <Tags size={20} /> },
    { name: 'Help', path: '/admin/help', icon: <HelpCircle size={20} /> },
  ];

  const sellerMenu = [
    { name: 'Dashboard', path: '/seller', icon: <LayoutDashboard size={20} /> },
    { name: 'Produk', path: '/seller/products', icon: <BookOpen size={20} /> },
    { name: 'Daftar Seller', path: '/seller/list', icon: <Users size={20} /> },
    { name: 'Pesanan', path: '/seller/orders', icon: <ShoppingBag size={20} /> },
    { name: 'Laporan', path: '/seller/reports', icon: <BarChart3 size={20} /> },
    { name: 'Chat', path: '/seller/chat', icon: <MessageCircle size={20} /> },
    { name: 'Help', path: '/seller/help', icon: <HelpCircle size={20} /> },
  ];

  const currentMenu =
    user.role === UserRole.SUPER_ADMIN ? adminMenu : sellerMenu;

  const profilePath =
    user.role === UserRole.SUPER_ADMIN ? '/admin/profile' : '/seller/profile';

  const profileImage = user.foto ? `http://localhost:8000/storage/${user.foto}` : null;

  return (
    <div className="h-screen flex bg-slate-100 overflow-hidden">

      {/* MOBILE OVERLAY */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
        />
      )}

      {/* ================= SIDEBAR ================= */}
      <aside
        className={`
        fixed md:relative z-40
        h-screen w-64
        bg-gradient-to-b from-slate-900 to-slate-950
        text-slate-300
        transition-transform duration-300
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}
      >
        <div className="flex flex-col h-full">

          {/* LOGO */}
          <div className="h-16 flex items-center px-6 border-b border-slate-800">
            <h1 className="text-lg font-bold tracking-wide text-white">
              SEKAINO
            </h1>
          </div>

          {/* MENU */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {currentMenu.map(item => {
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsSidebarOpen(false)}
                  className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg
                  transition-all duration-200 text-sm font-medium
                  ${isActive
                      ? 'bg-slate-800 text-white shadow-inner'
                      : 'hover:bg-slate-800 hover:text-white'
                    }
                `}
                >
                  <span className={isActive ? 'text-indigo-400' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* LOGOUT */}
          <div className="p-4 border-t border-slate-800">
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg
                       text-red-400 hover:bg-red-900/20 transition text-sm font-medium"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* ================= MAIN ================= */}
      <div className="flex-1 flex flex-col min-h-0">

        {/* HEADER */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-slate-100"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs text-slate-400">
                Dashboard
              </p>
              <p className="font-semibold text-slate-800">
                Halo, {user.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <span className="hidden sm:inline-block text-xs px-3 py-1 rounded-full bg-slate-200 text-slate-700 font-medium">
              {user.role.replace('_', ' ')}
            </span>

            <Link
              to={profilePath}
              className="h-9 w-9 rounded-full overflow-hidden border border-slate-300 hover:ring-2 hover:ring-indigo-500 transition"
            >
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-slate-200 flex items-center justify-center">
                  <UserIcon size={16} className="text-slate-600" />
                </div>
              )}
            </Link>
          </div>
        </header>

        {/* CONTENT */}
        <main className="flex-1 overflow-y-auto p-8 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
};

export default DashboardLayout;
