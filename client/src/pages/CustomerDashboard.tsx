import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, CalendarDays, ShoppingBag, UserCheck, Coffee, ShieldCheck, Clock, Sparkles } from 'lucide-react';
import { RootState } from '../store';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const CustomerDashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-espresso-950 via-espresso-900 to-brand-950 text-white rounded-3xl p-6 sm:p-8 shadow-card border border-espresso-800 relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Customer Portal</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
            Good morning, {user?.name || 'Valued Guest'}
          </h1>
          <p className="text-sm text-espresso-300 max-w-xl">
            Welcome back to CaféFlow. Explore upcoming capabilities for seamless ordering and rewards.
          </p>
        </div>
      </div>

      {/* Quick Action Cards */}
      <div className="space-y-4">
        <h3 className="font-display font-semibold text-lg text-espresso-900">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Card className="p-6 relative group border-espresso-200 hover:border-brand-300 transition-colors">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-brand-100 rounded-xl text-brand-800">
                <UtensilsCrossed className="w-6 h-6" />
              </div>
              <Badge variant="success">Active Now</Badge>
            </div>
            <h4 className="font-display font-bold text-base text-espresso-900 mb-1">Browse Menu</h4>
            <p className="text-xs text-espresso-500 mb-4">
              Explore artisanal brews, single-origin espressos, and fresh pastries.
            </p>
            <Link to="/menu">
              <Button variant="primary" size="sm" className="w-full">
                Explore Full Menu
              </Button>
            </Link>
          </Card>

          <Card className="p-6 relative group border-espresso-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-brand-100 rounded-xl text-brand-800">
                <CalendarDays className="w-6 h-6" />
              </div>
              <Badge variant="coming-soon">Phase 3</Badge>
            </div>
            <h4 className="font-display font-bold text-base text-espresso-900 mb-1">Reserve Table</h4>
            <p className="text-xs text-espresso-500 mb-4">
              Book seating in advance for meetings or quiet coffee sessions.
            </p>
            <Button variant="outline" size="sm" className="w-full" disabled>
              Book Table
            </Button>
          </Card>

          <Card className="p-6 relative group border-espresso-200">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-brand-100 rounded-xl text-brand-800">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <Badge variant="coming-soon">Phase 3</Badge>
            </div>
            <h4 className="font-display font-bold text-base text-espresso-900 mb-1">View Orders</h4>
            <p className="text-xs text-espresso-500 mb-4">
              Track live kitchen status and view past digital receipts.
            </p>
            <Button variant="outline" size="sm" className="w-full" disabled>
              Order History
            </Button>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Account Summary */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Account Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-espresso-50/70 border border-espresso-200">
              <div className="flex items-center gap-3">
                <UserCheck className="w-5 h-5 text-emerald-600" />
                <div>
                  <p className="text-xs font-semibold text-espresso-900">Profile Status</p>
                  <p className="text-[11px] text-espresso-500">{user?.email}</p>
                </div>
              </div>
              <Badge variant="success">Active</Badge>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-espresso-50/70 border border-espresso-200">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-brand-700" />
                <div>
                  <p className="text-xs font-semibold text-espresso-900">Role Authorization</p>
                  <p className="text-[11px] text-espresso-500">Customer Access Level</p>
                </div>
              </div>
              <Badge variant="primary">{user?.role}</Badge>
            </div>

            <div className="pt-2 flex justify-end">
              <Link to="/customer/profile">
                <Button variant="secondary" size="sm">
                  Edit Profile
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Personalized Section: Upcoming Capabilities */}
        <Card>
          <CardHeader>
            <CardTitle>Your Café Experience</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="flex items-start gap-3">
              <Coffee className="w-4 h-4 text-brand-700 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-espresso-900">QR Table Ordering</p>
                <p className="text-espresso-500 text-[11px]">Phase 2 feature for instant table-side mobile ordering.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-brand-700 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-espresso-900">Real-Time Kitchen Tracking</p>
                <p className="text-espresso-500 text-[11px]">Track your brew status from bean grinding to cup delivery.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
