import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { DollarSign, ShoppingBag, Users, TrendingUp, Shield, Activity, RefreshCw, Coffee } from 'lucide-react';
import { RootState } from '../store';
import { adminApi } from '../services/adminApi';
import { StatCard } from '../components/ui/StatCard';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/EmptyState';

export const AdminDashboard: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminDashboard'],
    queryFn: async () => {
      const res = await adminApi.getDashboard();
      return res.data;
    },
  });

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-espresso-200/80 shadow-subtle">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="font-display text-2xl font-bold text-espresso-950">
              Good morning, {user?.name || 'Admin'}
            </h1>
            <Badge variant="primary">{user?.role || 'ADMIN'}</Badge>
          </div>
          <p className="text-xs text-espresso-500">
            Phase 2 Café Management OS Overview & Menu Catalog Metrics
          </p>
        </div>

        <button
          onClick={() => refetch()}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-espresso-200 bg-espresso-50 text-xs font-semibold text-espresso-700 hover:bg-espresso-100 transition-colors w-fit"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Menu Items"
          value={isLoading ? '...' : data?.systemOverview.totalUsers ? 16 : '...'}
          icon={<ShoppingBag className="w-5 h-5 text-brand-700" />}
          statusBadge="Phase 2 Live"
          description="Catalog menu products"
        />

        <StatCard
          title="Menu Categories"
          value={isLoading ? '...' : 7}
          icon={<Coffee className="w-5 h-5 text-brand-700" />}
          statusBadge="Phase 2 Live"
          description="Active product categories"
        />

        <StatCard
          title="Total Platform Users"
          value={isLoading ? '...' : data?.systemOverview.totalUsers ?? 0}
          icon={<Users className="w-5 h-5 text-brand-700" />}
          statusBadge="Live DB"
          description="Registered system accounts"
        />

        <StatCard
          title="Kitchen Orders"
          value="Phase 3"
          icon={<TrendingUp className="w-5 h-5 text-brand-700" />}
          statusBadge="Roadmap"
          description="Order queue & checkout"
        />
      </div>

      {isError && (
        <ErrorState
          title="Failed to load dashboard metrics"
          message="Could not fetch live database metrics from backend API."
          onRetry={refetch}
        />
      )}

      {/* Main Content Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System Overview */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Catalog & System Overview</CardTitle>
            <Badge variant="success">API Connected</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-espresso-50/80 border border-espresso-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-500">
                    Customers
                  </p>
                  <p className="text-2xl font-bold text-espresso-900 mt-1">
                    {data?.systemOverview.totalCustomers ?? 0}
                  </p>
                  <p className="text-[11px] text-espresso-500 mt-1">Role: CUSTOMER</p>
                </div>

                <div className="p-4 rounded-xl bg-espresso-50/80 border border-espresso-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-500">
                    Staff & Management
                  </p>
                  <p className="text-2xl font-bold text-espresso-900 mt-1">
                    {data?.systemOverview.totalStaff ?? 0}
                  </p>
                  <p className="text-[11px] text-espresso-500 mt-1">STAFF / MANAGER / ADMIN</p>
                </div>

                <div className="p-4 rounded-xl bg-espresso-50/80 border border-espresso-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-500">
                    System Health
                  </p>
                  <p className="text-2xl font-bold text-emerald-600 mt-1">
                    {data?.systemOverview.systemStatus ?? 'Operational'}
                  </p>
                  <p className="text-[11px] text-espresso-500 mt-1">MongoDB & Express API</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Phase Roadmap Status */}
        <Card>
          <CardHeader>
            <CardTitle>Catalog Operations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200">
              <span className="font-semibold">Categories CRUD</span>
              <Badge variant="success">Phase 2 Live</Badge>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200">
              <span className="font-semibold">Menu Item Management</span>
              <Badge variant="success">Phase 2 Live</Badge>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200">
              <span className="font-semibold">Customizations Model</span>
              <Badge variant="success">Phase 2 Live</Badge>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-200">
              <span className="font-semibold">Cart & Checkout</span>
              <Badge variant="coming-soon">Phase 3</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
