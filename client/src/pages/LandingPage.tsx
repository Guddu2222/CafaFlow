import React from 'react';
import { Link } from 'react-router-dom';
import { Coffee, ArrowRight, ShieldCheck, Zap, Sparkles, LayoutDashboard, Utensils, BarChart } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const LandingPage: React.FC = () => {
  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative pt-16 md:pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100/80 border border-brand-200 text-brand-900 text-xs font-semibold mb-6 animate-fadeIn">
          <Sparkles className="w-3.5 h-3.5 text-brand-600" />
          <span>The Operating System for Modern Cafés</span>
        </div>

        <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-espresso-950 max-w-4xl mx-auto leading-[1.1]">
          Run your café.{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-700 via-brand-600 to-caramel-600">
            Delight your customers.
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-espresso-600 max-w-2xl mx-auto leading-relaxed">
          A modern platform for managing your café operations and creating better customer experiences. From counter to kitchen, simplified.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/register">
            <Button size="lg" className="w-full sm:w-auto font-semibold shadow-card" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Get Started Free
            </Button>
          </Link>
          <a href="#features">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              Explore Platform
            </Button>
          </a>
        </div>

        {/* Hero Dashboard Preview Component */}
        <div className="mt-14 max-w-5xl mx-auto rounded-2xl p-2 sm:p-4 bg-espresso-900 shadow-2xl border border-espresso-800 relative">
          <div className="bg-espresso-950 rounded-xl overflow-hidden border border-espresso-800/80 text-left p-4 sm:p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-espresso-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="text-xs text-espresso-400 font-mono pl-2">cafeflow.app/admin</span>
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-widest text-brand-400 bg-brand-500/10 px-2.5 py-0.5 rounded-full border border-brand-500/20">
                Phase 1 Preview
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-espresso-900 border border-espresso-800">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-400">Today's Revenue</p>
                <p className="text-2xl font-bold text-white mt-1">$1,840.50</p>
                <p className="text-xs text-emerald-400 mt-1">↑ +14% vs yesterday</p>
              </div>
              <div className="p-4 rounded-xl bg-espresso-900 border border-espresso-800">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-400">Total Orders</p>
                <p className="text-2xl font-bold text-white mt-1">128</p>
                <p className="text-xs text-emerald-400 mt-1">12 active tables</p>
              </div>
              <div className="p-4 rounded-xl bg-espresso-900 border border-espresso-800">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-400">Avg Preparation</p>
                <p className="text-2xl font-bold text-white mt-1">4.2 min</p>
                <p className="text-xs text-brand-300 mt-1">Optimal speed</p>
              </div>
              <div className="p-4 rounded-xl bg-espresso-900 border border-espresso-800">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-400">Customer Satisfaction</p>
                <p className="text-2xl font-bold text-white mt-1">98.4%</p>
                <p className="text-xs text-emerald-400 mt-1">Based on 64 ratings</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Preview Section */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-espresso-900">
            Engineered for modern café workflows
          </h2>
          <p className="text-sm text-espresso-600 mt-3">
            Designed to bring quiet efficiency to staff and delightful speed to customers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-white border border-espresso-200/80 shadow-subtle hover:border-brand-300 transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-brand-100 text-brand-900 flex items-center justify-center mb-6">
              <Zap className="w-6 h-6 text-brand-700" />
            </div>
            <h3 className="font-display text-xl font-bold text-espresso-900 mb-2">
              Smarter Operations
            </h3>
            <p className="text-sm text-espresso-600 leading-relaxed">
              Unify front-of-house orders, table reservations, and kitchen queues into a single high-performance dashboard.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-white border border-espresso-200/80 shadow-subtle hover:border-brand-300 transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-brand-100 text-brand-900 flex items-center justify-center mb-6">
              <Utensils className="w-6 h-6 text-brand-700" />
            </div>
            <h3 className="font-display text-xl font-bold text-espresso-900 mb-2">
              Seamless Customer Experience
            </h3>
            <p className="text-sm text-espresso-600 leading-relaxed">
              Elevate guest satisfaction with instant QR code table ordering, digital menus, and real-time status notifications.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-white border border-espresso-200/80 shadow-subtle hover:border-brand-300 transition-all duration-300">
            <div className="w-12 h-12 rounded-xl bg-brand-100 text-brand-900 flex items-center justify-center mb-6">
              <BarChart className="w-6 h-6 text-brand-700" />
            </div>
            <h3 className="font-display text-xl font-bold text-espresso-900 mb-2">
              Real-Time Insights
            </h3>
            <p className="text-sm text-espresso-600 leading-relaxed">
              Monitor revenue trends, top-performing coffee items, inventory alerts, and peak hours with live analytics.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-espresso-950 text-white rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden shadow-2xl border border-espresso-900">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Build a better café experience.
          </h2>
          <p className="text-espresso-300 max-w-xl mx-auto mt-4 text-sm sm:text-base">
            Join forward-thinking cafés already establishing their modern operating foundation.
          </p>
          <div className="mt-8">
            <Link to="/register">
              <Button size="lg" className="bg-brand-500 text-espresso-950 hover:bg-brand-400 font-semibold px-8">
                Get Started Now
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
