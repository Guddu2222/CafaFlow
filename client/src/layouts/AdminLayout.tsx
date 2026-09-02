import React, { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import {
  Coffee,
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingBag,
  CalendarDays,
  Package,
  Users,
  UserCheck,
  BarChart3,
  Settings,
  User as UserIcon,
  LogOut,
  Bell,
  Search,
  Menu,
  X,
  CreditCard,
} from 'lucide-react';
import { RootState } from '../store';
import { logout } from '../store/authSlice';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { authApi } from '../services/authApi';

export const AdminLayout: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      // clear local state
    }
    dispatch(logout());
    navigate('/login');
  };

  const navGroups = [
    {
      title: 'Operations & Real-Time',
      items: [
        { label: 'Overview', path: '/admin', icon: LayoutDashboard, status: 'active' },
        { label: 'Live Operations', path: '/admin/operations', icon: BarChart3, status: 'active' },
        { label: 'Kitchen KDS', path: '/kitchen', icon: UtensilsCrossed, status: 'active' },
        { label: 'Table Floor View', path: '/admin/tables', icon: Coffee, status: 'active' },
        { label: 'Reservations', path: '/admin/reservations', icon: CalendarDays, status: 'active' },
      ],
    },
    {
      title: 'Catalog & Business',
      items: [
        { label: 'Categories', path: '/admin/categories', icon: Coffee, status: 'active' },
        { label: 'Menu Catalog', path: '/admin/menu', icon: UtensilsCrossed, status: 'active' },
        { label: 'Orders', path: '/admin/orders', icon: ShoppingBag, status: 'active' },
        { label: 'Payments', path: '/admin/payments', icon: CreditCard, status: 'active' },
        { label: 'Inventory', path: '/admin/inventory', icon: Package, status: 'coming-soon' },
      ],
    },
    {
      title: 'People & Insights',
      items: [
        { label: 'Customers', path: '/admin/customers', icon: Users, status: 'coming-soon' },
        { label: 'Employees', path: '/admin/employees', icon: UserCheck, status: 'coming-soon' },
      ],
    },
    {
      title: 'System',
      items: [
        { label: 'Profile', path: '/admin/profile', icon: UserIcon, status: 'active' },
        { label: 'Settings', path: '/admin/settings', icon: Settings, status: 'active' },
      ],
    },
  ];

  return (
    <div className="min-h-screen flex bg-espresso-950 text-espresso-100">
      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Desktop & Mobile Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-espresso-900 border-r border-espresso-800 flex flex-col transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Sidebar Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-espresso-800">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-500 text-espresso-950 flex items-center justify-center font-bold">
              <Coffee className="w-4.5 h-4.5 text-espresso-950" />
            </div>
            <span className="font-display text-lg font-bold text-white tracking-tight">
              CaféFlow OS
            </span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-espresso-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-6">
          {navGroups.map((group, idx) => (
            <div key={idx} className="space-y-1.5">
              <h4 className="px-3 text-[10px] font-bold uppercase tracking-wider text-espresso-400">
                {group.title}
              </h4>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                const isComingSoon = item.status === 'coming-soon';

                if (isComingSoon) {
                  return (
                    <div
                      key={item.label}
                      className="flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-espresso-500 cursor-not-allowed opacity-60"
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-espresso-500" />
                        <span>{item.label}</span>
                      </div>
                      <Badge variant="coming-soon">Soon</Badge>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-brand-500/15 text-brand-300 font-semibold border border-brand-500/30'
                        : 'text-espresso-300 hover:bg-espresso-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-brand-400' : 'text-espresso-400'}`} />
                      <span>{item.label}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Sidebar Footer User Card */}
        <div className="p-4 border-t border-espresso-800 bg-espresso-950/50">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name || 'Admin'} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[10px] text-espresso-400 truncate">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-espresso-400 hover:text-red-400 p-1.5 rounded-lg transition-colors"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Admin Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#FAFAF9] text-espresso-900">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-espresso-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30 shadow-subtle">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-espresso-700 hover:bg-espresso-100"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Global Search Input Bar */}
            <div className="relative hidden sm:block w-72">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-espresso-400" />
              <input
                type="text"
                placeholder="Search orders, menu, customers..."
                className="w-full bg-espresso-50/70 border border-espresso-200 rounded-lg pl-9 pr-3 py-1.5 text-xs text-espresso-900 focus:outline-none focus:ring-2 focus:ring-espresso-900"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Badge variant="primary">{user?.role || 'ADMIN'}</Badge>

            {/* Notification Bell Link */}
            <Link
              to="/notifications"
              className="p-2 rounded-lg text-espresso-600 hover:bg-espresso-100 relative"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-600 rounded-full" />
            </Link>

            {/* Topbar User Profile Menu */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2.5 focus:outline-none"
              >
                <Avatar name={user?.name || 'Admin'} size="sm" />
                <span className="hidden md:inline text-xs font-semibold text-espresso-800">
                  {user?.name}
                </span>
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-dropdown border border-espresso-200 py-1.5 z-50 animate-fadeIn">
                  <div className="px-4 py-2 border-b border-espresso-100">
                    <p className="text-xs font-semibold text-espresso-900">{user?.name}</p>
                    <p className="text-[11px] text-espresso-500 truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/admin/profile"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-espresso-700 hover:bg-espresso-50"
                  >
                    <UserIcon className="w-4 h-4" />
                    Admin Profile
                  </Link>
                  <Link
                    to="/admin/settings"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-espresso-700 hover:bg-espresso-50"
                  >
                    <Settings className="w-4 h-4" />
                    System Settings
                  </Link>

                  <div className="border-t border-espresso-100 my-1" />

                  <button
                    onClick={handleLogout}
                    className="w-full text-left flex items-center gap-2 px-4 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Admin Dashboard Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
