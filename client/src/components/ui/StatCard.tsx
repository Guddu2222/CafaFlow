import React from 'react';
import { Card } from './Card';
import { Badge } from './Badge';

export interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  statusBadge?: string;
  description?: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  statusBadge = 'Preview',
  description,
  change,
  changeType = 'neutral',
}) => {
  return (
    <Card className="p-5 relative overflow-hidden">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-espresso-500">
          {title}
        </span>
        <div className="flex items-center gap-2">
          {statusBadge && <Badge variant="coming-soon">{statusBadge}</Badge>}
          {icon && <div className="p-2 bg-brand-50 rounded-lg text-brand-700">{icon}</div>}
        </div>
      </div>

      <div className="mt-3">
        <p className="text-2xl font-display font-bold text-espresso-900">{value}</p>
        {(description || change) && (
          <div className="mt-1 flex items-center gap-2 text-xs">
            {change && (
              <span
                className={`font-semibold ${
                  changeType === 'positive'
                    ? 'text-emerald-600'
                    : changeType === 'negative'
                    ? 'text-red-600'
                    : 'text-espresso-500'
                }`}
              >
                {change}
              </span>
            )}
            {description && <span className="text-espresso-500">{description}</span>}
          </div>
        )}
      </div>
    </Card>
  );
};
