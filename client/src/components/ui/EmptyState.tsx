import React from 'react';
import { Coffee, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = <Coffee className="w-10 h-10 text-brand-600" />,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-white border border-espresso-200/80 rounded-2xl shadow-subtle my-4">
      <div className="p-3 bg-brand-50 rounded-2xl mb-3">{icon}</div>
      <h3 className="font-display font-semibold text-lg text-espresso-900">{title}</h3>
      <p className="text-sm text-espresso-500 max-w-sm mt-1 mb-4">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message = 'We encountered an error loading this information. Please try again.',
  onRetry,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-red-50/50 border border-red-200 rounded-2xl my-4">
      <div className="p-3 bg-red-100 rounded-2xl text-red-600 mb-3">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h3 className="font-display font-semibold text-lg text-red-900">{title}</h3>
      <p className="text-sm text-red-700 max-w-md mt-1 mb-4">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" leftIcon={<RefreshCw className="w-3.5 h-3.5" />} onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
};

export const LoadingState: React.FC<{ message?: string }> = ({
  message = 'Loading CaféFlow...',
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] w-full p-6 text-center">
      <div className="w-12 h-12 rounded-2xl bg-brand-100 flex items-center justify-center animate-bounce mb-3 border border-brand-200">
        <Coffee className="w-6 h-6 text-brand-800" />
      </div>
      <p className="text-sm font-medium text-espresso-600 animate-pulse">{message}</p>
    </div>
  );
};
