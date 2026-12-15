import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../context/OpportunityContext';
import { useStudent } from '../../context/StudentContext';
import { isAppwriteConfigured } from '../../lib/appwrite';
import { cn } from '../../lib/utils';
import {
  Activity,
  BarChart2,
  Bell,
  Bookmark,
  BookOpen,
  Briefcase,
  Calendar,
  Compass,
  CreditCard,
  Database,
  LayoutDashboard,
  LogOut,
  Shield,
  Sparkles,
  Target,
  UserCircle,
  X,
} from 'lucide-react';

interface SidebarProps {
  onCloseMobile?: () => void;
}

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number | null;
  badgeColor?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ onCloseMobile }) => {
  const { user, logout, isDemoMode } = useAuth();
  const { stats } = useOpportunities();
  const { unreadCount } = useStudent();
  const navigate = useNavigate();
  const configured = isAppwriteConfigured();

  const handleSignOut = async () => {
    await logout();
    onCloseMobile?.();
    navigate('/login');
  };

  const sections: { title: string; items: NavItem[] }[] = [
    {
      title: 'Overview',
      items: [
        { to: '/', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/performance', label: 'Performance Detector', icon: Activity },
        { to: '/analytics', label: 'Analytics & Reports', icon: BarChart2 },
      ],
    },
    {
      title: 'Career & Tracking',
      items: [
        {
          to: '/opportunities',
          label: 'Opportunities Hub',
          icon: Compass,
          badge: stats.total > 0 ? stats.total : null,
          badgeColor: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
        },
        {
          to: '/applications',
          label: 'Applications Tracker',
          icon: Briefcase,
          badge: stats.inProgress > 0 ? stats.inProgress : null,
          badgeColor: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30',
        },
        { to: '/recommendations', label: 'Career Matches', icon: Sparkles },
        { to: '/resources', label: 'Learning Center', icon: BookOpen },
      ],
    },
    {
      title: 'Schedule & Saved',
      items: [
        {
          to: '/deadlines',
          label: 'Deadlines',
          icon: Calendar,
          badge: stats.upcomingDeadlinesCount > 0 ? `${stats.upcomingDeadlinesCount} urgent` : null,
          badgeColor: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
        },
        {
          to: '/saved',
          label: 'Saved Hub',
          icon: Bookmark,
          badge: stats.saved > 0 ? stats.saved : null,
          badgeColor: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30',
        },
        {
          to: '/notifications',
          label: 'Notifications',
          icon: Bell,
          badge: unreadCount > 0 ? unreadCount : null,
          badgeColor: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
        },
      ],
    },
    {
      title: 'Account & System',
      items: [
        { to: '/profile', label: 'Student Profile', icon: UserCircle },
        { to: '/pricing', label: 'Plans & Pricing', icon: CreditCard },
        {
          to: '/setup',
          label: 'Appwrite TablesDB',
          icon: Database,
          badge: configured && !isDemoMode ? 'Live' : 'Setup',
          badgeColor:
            configured && !isDemoMode
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
        },
        ...(user?.role === 'admin'
          ? [
              {
                to: '/admin',
                label: 'Admin Panel',
                icon: Shield,
                badge: 'RBAC',
                badgeColor: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
              },
            ]
          : []),
      ],
    },
  ];

  return (
    <aside className="w-72 lg:w-64 bg-white dark:bg-slate-900/95 border-r border-slate-200/90 dark:border-slate-800 flex flex-col justify-between h-full select-none">
      {/* Brand Header */}
      <div className="flex-1 overflow-y-auto">
        <div className="h-16 px-5 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
          <NavLink to="/" onClick={onCloseMobile} className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/25 border border-indigo-400/30 group-hover:scale-105 transition-transform">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight text-slate-900 dark:text-white leading-none">
                SkillTrack
              </h1>
              <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                Student Career Suite
              </p>
            </div>
          </NavLink>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Sections */}
        <nav className="px-3 py-4 space-y-5" aria-label="Main navigation">
          {sections.map((section) => (
            <div key={section.title} className="space-y-1">
              <div className="px-3 pb-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {section.title}
              </div>
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={onCloseMobile}
                    className={({ isActive }) =>
                      cn(
                        'relative flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-semibold transition-all duration-150 group',
                        isActive
                          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25 border border-indigo-500/40'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/90 dark:hover:bg-slate-800/70 border border-transparent'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={cn(
                              'w-4 h-4 shrink-0 transition-colors',
                              isActive
                                ? 'text-white'
                                : 'text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400'
                            )}
                          />
                          <span className="truncate">{item.label}</span>
                        </div>

                        {item.badge !== undefined && item.badge !== null && (
                          <span
                            className={cn(
                              'px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 tabular-nums',
                              isActive ? 'bg-white/20 text-white border-white/30' : item.badgeColor
                            )}
                          >
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* User Footer & Logout */}
      <div className="p-3.5 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-900/70">
        {user ? (
          <div className="space-y-2">
            <NavLink
              to="/profile"
              onClick={onCloseMobile}
              className="flex items-center justify-between gap-2.5 p-2 rounded-xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60 hover:border-indigo-400 dark:hover:border-indigo-500/50 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                  {user.name ? user.name.charAt(0) : 'U'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                </div>
              </div>

              {isDemoMode && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 uppercase shrink-0">
                  {user.role === 'admin' ? 'Admin' : 'Demo'}
                </span>
              )}
            </NavLink>

            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/30 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="text-xs text-slate-500 dark:text-slate-400 text-center">
            SkillTrack Platform
          </div>
        )}
      </div>
    </aside>
  );
};
