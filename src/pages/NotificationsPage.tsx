import React from 'react';
import { Link } from 'react-router-dom';
import { useStudent } from '../context/StudentContext';
import { SeoHead } from '../components/common/SeoHead';
import { Button } from '../components/common/Button';
import { Bell, CheckCheck, CheckCircle2, Settings } from 'lucide-react';
import { cn, formatDate } from '../lib/utils';

export const NotificationsPage: React.FC = () => {
  const {
    notifications,
    unreadCount,
    notificationPrefs,
    markNotificationRead,
    markAllNotificationsRead,
    updateNotificationPrefs,
  } = useStudent();

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <SeoHead
        title="Notifications & Preferences"
        description="Manage application deadline reminders, follow-up alerts, learning reminders, and notification preferences."
        canonicalPath="/notifications"
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Bell className="w-7 h-7 text-indigo-500" />
            <span>Notifications &amp; Reminders</span>
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Alerts generated from your real application deadlines, follow-up dates, learning activity, and profile state.
          </p>
        </div>

        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllNotificationsRead} icon={<CheckCheck className="w-4 h-4" />}>
            Mark All Read ({unreadCount})
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Notifications Feed */}
        <div className="lg:col-span-2 space-y-3">
          {notifications.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center border border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-900 dark:text-white">No active alerts right now</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Deadlines and follow-up reminders within your configured lead window will appear here.
              </p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={cn(
                  'glass-panel rounded-2xl p-4 border transition-all flex items-start justify-between gap-3',
                  n.isRead
                    ? 'border-slate-200 dark:border-slate-800 opacity-75'
                    : 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/40 dark:bg-indigo-950/20'
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                      {n.type}
                    </span>
                    <span className="text-[11px] text-slate-400">{formatDate(n.createdAt)}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
                  {n.actionUrl && (
                    <Link
                      to={n.actionUrl}
                      className="inline-block text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline pt-1"
                    >
                      Open related section →
                    </Link>
                  )}
                </div>

                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        {/* Preferences Panel */}
        <div className="glass-panel rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-4 h-fit">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Settings className="w-4 h-4 text-indigo-500" />
            <span>Notification Preferences</span>
          </h3>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 cursor-pointer">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Application Deadline Alerts</span>
              <input
                type="checkbox"
                checked={notificationPrefs.deadlineReminders}
                onChange={(e) =>
                  updateNotificationPrefs({ ...notificationPrefs, deadlineReminders: e.target.checked })
                }
              />
            </label>

            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 space-y-1.5">
              <span className="font-semibold text-slate-700 dark:text-slate-200 block">
                Deadline Alert Window
              </span>
              <select
                value={notificationPrefs.deadlineLeadDays}
                onChange={(e) =>
                  updateNotificationPrefs({
                    ...notificationPrefs,
                    deadlineLeadDays: Number(e.target.value) as 3 | 7 | 14,
                  })
                }
                className="w-full rounded-lg px-2.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value={3}>3 days before deadline</option>
                <option value={7}>7 days before deadline</option>
                <option value={14}>14 days before deadline</option>
              </select>
            </div>

            <label className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 cursor-pointer">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Follow-up Reminders</span>
              <input
                type="checkbox"
                checked={notificationPrefs.followUpReminders}
                onChange={(e) =>
                  updateNotificationPrefs({ ...notificationPrefs, followUpReminders: e.target.checked })
                }
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 cursor-pointer">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Learning Nudges</span>
              <input
                type="checkbox"
                checked={notificationPrefs.learningReminders}
                onChange={(e) =>
                  updateNotificationPrefs({ ...notificationPrefs, learningReminders: e.target.checked })
                }
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 cursor-pointer">
              <span className="font-semibold text-slate-700 dark:text-slate-200">Profile Completeness Tips</span>
              <input
                type="checkbox"
                checked={notificationPrefs.profileUpdates}
                onChange={(e) =>
                  updateNotificationPrefs({ ...notificationPrefs, profileUpdates: e.target.checked })
                }
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
