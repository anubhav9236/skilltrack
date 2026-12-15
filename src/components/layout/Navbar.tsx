import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useStudent } from '../../context/StudentContext';
import { isAppwriteConfigured } from '../../lib/appwrite';
import { Button } from '../common/Button';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Menu, Moon, Plus, Sun, CheckCheck, Search, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

interface NavbarProps {
  onOpenMobileSidebar: () => void;
  onOpenAddModal: () => void;
}

const ROUTE_TITLES: { match: string; section: string; label: string }[] = [
  { match: '/performance', section: 'Overview', label: 'Performance Detector' },
  { match: '/analytics', section: 'Overview', label: 'Analytics & Reports' },
  { match: '/opportunities/', section: 'Career', label: 'Opportunity Details' },
  { match: '/opportunities', section: 'Career', label: 'Opportunities Hub' },
  { match: '/applications', section: 'Career', label: 'Applications Tracker' },
  { match: '/recommendations', section: 'Career', label: 'Career Matches' },
  { match: '/resources', section: 'Career', label: 'Learning Center' },
  { match: '/deadlines', section: 'Schedule', label: 'Deadlines' },
  { match: '/saved', section: 'Schedule', label: 'Saved Hub' },
  { match: '/notifications', section: 'Schedule', label: 'Notifications' },
  { match: '/profile', section: 'Account', label: 'Student Profile' },
  { match: '/setup', section: 'System', label: 'Appwrite TablesDB' },
  { match: '/admin', section: 'Admin', label: 'Admin Panel' },
  { match: '/', section: 'Overview', label: 'Dashboard' },
];

export const Navbar: React.FC<NavbarProps> = ({
  onOpenMobileSidebar,
  onOpenAddModal,
}) => {
  const { isDemoMode, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useStudent();
  const configured = isAppwriteConfigured();
  const location = useLocation();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const activeRoute =
    ROUTE_TITLES.find((r) =>
      r.match === '/' ? location.pathname === '/' : location.pathname.startsWith(r.match)
    ) || { section: 'SkillTrack', label: 'Workspace' };

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    if (notifOpen) {
      document.addEventListener('mousedown', handleMouseDown);
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [notifOpen]);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Context Breadcrumb */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs min-w-0">
          <span className="font-medium text-slate-400 dark:text-slate-500">{activeRoute.section}</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0" />
          <span className="font-bold text-slate-800 dark:text-slate-100 truncate">
            {activeRoute.label}
          </span>
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="ml-2 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/30"
            >
              Admin Access
            </Link>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Quick Explore shortcut */}
        <button
          type="button"
          onClick={() => navigate('/opportunities')}
          className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/60 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-indigo-400/50 transition-all"
          title="Browse Opportunities Hub"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Explore Opportunities</span>
        </button>

        {/* Appwrite Connection Badge */}
        <Link
          to="/setup"
          className="hidden xl:inline-flex items-center gap-1.5 text-xs font-semibold transition-transform hover:scale-[1.02]"
          title="View Appwrite TablesDB connection status"
        >
          {configured && !isDemoMode ? (
            <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Cloud Live</span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span>Sandbox Mode</span>
            </span>
          )}
        </Link>

        {/* Theme Switcher */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white hover:border-indigo-400/40 transition-all"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-white hover:border-indigo-400/40 transition-all"
            aria-label="Open notifications"
            aria-expanded={notifOpen}
            aria-haspopup="true"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-sm tabular-nums">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl z-40 overflow-hidden animate-slide-up"
              role="region"
              aria-label="Notifications panel"
            >
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">Notifications</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {unreadCount} unread reminder{unreadCount === 1 ? '' : 's'}
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    All caught up! No active reminders right now.
                  </div>
                ) : (
                  notifications.slice(0, 5).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className={cn(
                        'w-full text-left px-4 py-3 text-xs transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60',
                        !n.isRead && 'bg-indigo-50/70 dark:bg-indigo-950/20'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-bold text-slate-900 dark:text-white">{n.title}</p>
                        {!n.isRead && <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />}
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                    </button>
                  ))
                )}
              </div>

              <Link
                to="/notifications"
                onClick={() => setNotifOpen(false)}
                className="block text-center py-2.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 border-t border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
              >
                View All Notifications &amp; Preferences
              </Link>
            </div>
          )}
        </div>

        {/* Add Opportunity Quick Action */}
        <Button
          size="sm"
          onClick={onOpenAddModal}
          icon={<Plus className="w-4 h-4" />}
          className="shadow-sm"
        >
          <span className="hidden sm:inline">Track Opportunity</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>
    </header>
  );
};
