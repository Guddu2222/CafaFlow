import React, { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Coffee, Menu as MenuIcon, X, User as UserIcon, LogOut, ShoppingBag } from 'lucide-react';
import { RootState } from '../store';
import { logout } from '../store/authSlice';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { authApi } from '../services/authApi';

export const PublicLayout: React.FC = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const { totalItemCount } = useSelector((state: RootState) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      // proceed regardless
    }
    dispatch(logout());
    navigate('/login');
  };

  const dashboardPath = user?.role === 'CUSTOMER' ? '/customer' : '/admin';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6]">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-espresso-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-espresso-900 text-brand-100 flex items-center justify-center font-display font-bold shadow-sm transition-transform group-hover:scale-105">
              <Coffee className="w-5 h-5 text-brand-300" />
            </div>
            <span className="font-display text-xl font-bold text-espresso-900 tracking-tight">
              CaféFlow
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8">
            <Link
              to="/"
              className="text-sm font-medium text-espresso-700 hover:text-espresso-900 transition-colors"
            >
              Home
            </Link>
            <a
              href="/#features"
              className="text-sm font-medium text-espresso-700 hover:text-espresso-900 transition-colors"
            >
              Features
            </a>
            <Link
              to="/about"
              className="text-sm font-medium text-espresso-700 hover:text-espresso-900 transition-colors"
            >
              About
            </Link>
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/cart" className="relative p-2 text-espresso-700 hover:text-espresso-900 transition-colors">
              <ShoppingBag className="w-5 h-5" />
              {totalItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-espresso-900 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalItemCount}
                </span>
              )}
            </Link>
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                <Link to={dashboardPath}>
                  <Button variant="outline" size="sm">
                    Dashboard
                  </Button>
                </Link>
                <div className="flex items-center gap-2 pl-2 border-l border-espresso-200">
                  <Avatar name={user.name} size="sm" />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    title="Log out"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-espresso-700 hover:bg-espresso-100"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-espresso-200 px-4 pt-2 pb-6 space-y-3 animate-fadeIn">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-base font-medium text-espresso-800"
            >
              Home
            </Link>
            <a
              href="/#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-base font-medium text-espresso-800"
            >
              Features
            </a>
            <Link
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-base font-medium text-espresso-800"
            >
              About
            </Link>

            <div className="pt-4 border-t border-espresso-100 flex flex-col gap-2">
              {isAuthenticated && user ? (
                <>
                  <Link to={dashboardPath} onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="primary" className="w-full">
                      Go to Dashboard
                    </Button>
                  </Link>
                  <Button variant="outline" className="w-full" onClick={handleLogout}>
                    Log Out
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="primary" className="w-full">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-espresso-950 text-espresso-300 py-12 border-t border-espresso-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-brand-500 text-espresso-950 flex items-center justify-center font-bold text-xs">
                CF
              </div>
              <span className="font-display text-lg font-bold text-white">CaféFlow</span>
            </div>
            <p className="text-xs text-espresso-400 leading-relaxed">
              A modern operating system for cafés. Streamlining operations and elevating customer experiences.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Product</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="/#features" className="hover:text-white transition-colors">Features</a></li>
              <li><span className="text-espresso-500">Menu Management (Phase 2)</span></li>
              <li><span className="text-espresso-500">QR Ordering (Phase 2)</span></li>
              <li><span className="text-espresso-500">Analytics (Phase 2)</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Company</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><span className="text-espresso-500">Careers</span></li>
              <li><span className="text-espresso-500">Contact</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-white uppercase tracking-wider mb-3">Legal</h4>
            <ul className="space-y-2 text-xs">
              <li><span className="text-espresso-500">Privacy Policy</span></li>
              <li><span className="text-espresso-500">Terms of Service</span></li>
              <li><span className="text-espresso-500">Security</span></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-6 border-t border-espresso-900 text-xs text-espresso-500 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} CaféFlow Inc. All rights reserved.</p>
          <p>Phase 1 Foundation Architecture</p>
        </div>
      </footer>
    </div>
  );
};
