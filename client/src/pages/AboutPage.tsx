import React from 'react';
import { Coffee, ShieldCheck, Zap, Layers, Sparkles } from 'lucide-react';
import { Card } from '../components/ui/Card';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 text-brand-900 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-brand-700" />
          <span>Product Philosophy</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-espresso-950">
          About CaféFlow
        </h1>
        <p className="text-espresso-600 text-base leading-relaxed">
          CaféFlow is designed as a modern operating system for cafés, built from the ground up for speed, reliability, and refined user experience.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 space-y-3">
          <div className="p-2.5 w-fit rounded-xl bg-brand-100 text-brand-900">
            <Zap className="w-5 h-5 text-brand-700" />
          </div>
          <h3 className="font-display font-bold text-lg text-espresso-900">Our Mission</h3>
          <p className="text-xs text-espresso-600 leading-relaxed">
            To empower café owners, baristas, and managers with an intuitive digital ecosystem that removes operational friction and lets them focus on crafting great coffee and guest memories.
          </p>
        </Card>

        <Card className="p-6 space-y-3">
          <div className="p-2.5 w-fit rounded-xl bg-brand-100 text-brand-900">
            <ShieldCheck className="w-5 h-5 text-brand-700" />
          </div>
          <h3 className="font-display font-bold text-lg text-espresso-900">Phase 1 Foundation</h3>
          <p className="text-xs text-espresso-600 leading-relaxed">
            Phase 1 establishes our high-reliability architecture: TypeScript monorepo, JWT/cookie authentication, fine-grained Role-Based Access Control (RBAC), and our Tailwind design system.
          </p>
        </Card>
      </div>
    </div>
  );
};
