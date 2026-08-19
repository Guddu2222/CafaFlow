import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const ForbiddenPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] p-4 text-center">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-espresso-200 shadow-dropdown space-y-4">
        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto border border-red-200">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h1 className="font-display text-3xl font-bold text-espresso-950">403 Access Denied</h1>
        <p className="text-xs text-espresso-600 leading-relaxed">
          You do not have the required role permissions to access this area. Please contact your system administrator if you believe this is an error.
        </p>
        <div className="pt-2">
          <Link to="/">
            <Button variant="primary" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Return to Safety
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] p-4 text-center">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-espresso-200 shadow-dropdown space-y-4">
        <h1 className="font-display text-5xl font-extrabold text-espresso-950">404</h1>
        <h2 className="font-display text-xl font-bold text-espresso-800">Page Not Found</h2>
        <p className="text-xs text-espresso-600 leading-relaxed">
          The route you requested could not be located on CaféFlow.
        </p>
        <div className="pt-2">
          <Link to="/">
            <Button variant="primary" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
