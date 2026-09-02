import React, { useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Coffee, User as UserIcon, Settings, LogOut, Menu, X, LayoutDashboard, Clock, ShoppingBag, CreditCard } from 'lucide-react';
import { RootState } from '../store';
import { logout } from '../store/authSlice';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';
import { authApi } from '../services/authApi';

export const CustomerLayout: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { totalItemCount } = useSelector((state: RootState) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      // clear anyway
    }
    dispatch(logout());
    navigate('/login');
  };

  const navItems = [
    { label: 'Overview', path: '/customer', icon: LayoutDashboard },
    { label: 'Browse Menu', path: '/menu', icon: Coffee },
    { label: 'My Orders', path: '/customer/orders', icon: Clock },
    { label: 'Reservations', path: '/customer/reservations', icon: Clock },
    { label: 'Notifications', path: '/notifications', icon: Clock },
    { label: 'Payments', path: '/customer/payments', icon: CreditCard },
    { label: 'Profile', path: '/customer/profile', icon: UserIcon },
    { label: 'Settings', path: '/customer/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      {/* Customer Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-espresso-200/80 shadow-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/customer" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-espresso-900 text-brand-100 flex items-center justify-center font-bold text-sm">
                <Coffee className="w-4 h-4 text-brand-300" />
              </div>
              <span className="font-display text-lg font-bold text-espresso-900">
                CaféFlow Portal
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-brand-100 text-brand-900'
                        : 'text-espresso-600 hover:text-espresso-900 hover:bg-espresso-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/cart" className="relative p-2 text-espresso-700 hover:text-espresso-900 transition-colors">
              <ShoppingBag className="w-5 h-5" />
              {totalItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-espresso-900 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalItemCount}
                </span>
              )}
            </Link>
            <Badge variant="primary">{user?.role || 'CUSTOMER'}</Badge>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-2 p-1 rounded-full hover:bg-espresso-100 transition-colors focus:outline-none"
              >
                <Avatar name={user?.name || 'Customer'} size="sm" />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-dropdown border border-espresso-200 py-1.5 z-50 animate-fadeIn">
                  <div className="px-4 py-2 border-b border-espresso-100">
                    <p className="text-sm font-semibold text-espresso-900">{user?.name}</p>
                    <p className="text-xs text-espresso-500 truncate">{user?.email}</p>
                  </div>

                  <Link
                    to="/customer/profile"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-espresso-700 hover:bg-espresso-50"
                  >
                    <UserIcon className="w-4 h-4" />
                    Profile Details
                  </Link>
                  <Link
                    to="/customer/settings"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-espresso-700 hover:bg-espresso-50"
                  >
                    <Settings className="w-4 h-4" />
                    Account Settings
                  </Link>

                  <div className="border-t border-espresso-100 my-1"></div>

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

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
              className="md:hidden p-2 rounded-lg text-espresso-700 hover:bg-espresso-100"
            >
              {mobileDrawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileDrawerOpen && (
          <div className="md:hidden bg-white border-b border-espresso-200 px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileDrawerOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-brand-100 text-brand-900' : 'text-espresso-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
};
