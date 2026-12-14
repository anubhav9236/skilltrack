import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { isAppwriteConfigured } from '../../lib/appwrite';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from './Button';

export const AdminRoute: React.FC = () => {
  const { user, isDemoMode } = useAuth();
  const isAuthorizedAdmin =
    Boolean(user) &&
    user?.role === 'admin' &&
    (!isDemoMode || !isAppwriteConfigured());

  if (!isAuthorizedAdmin) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-500 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Admin Access Required
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          This area is restricted to authorized platform administrators. Normal student accounts cannot access admin moderation or catalog controls.
        </p>
        <Link to="/" className="inline-block">
          <Button icon={<ArrowLeft className="w-4 h-4" />}>Return to Student Dashboard</Button>
        </Link>
      </div>
    );
  }

  return <Outlet />;
};
