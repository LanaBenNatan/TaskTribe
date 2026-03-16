'use client';

import { useStore } from '@/lib/store';
import Link from 'next/link';

const TYPE_META = {
  chore_assigned: { icon: '📋', label: 'Chore Assigned', color: 'bg-indigo-50 border-indigo-200 dark:bg-indigo-950 dark:border-indigo-800' },
  chore_done: { icon: '✅', label: 'Needs Approval', color: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:border-yellow-800' },
};

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationsPage() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead, requestBrowserPermission } = useStore();

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            🔔 Notifications
            {unreadCount > 0 && (
              <span className="ml-2 rounded-full bg-indigo-500 px-2 py-0.5 text-sm font-semibold text-white">
                {unreadCount} new
              </span>
            )}
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Alerts for chore assignments and completions
          </p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <button
              onClick={markAllNotificationsRead}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Mark all read
            </button>
          )}
          <button
            onClick={requestBrowserPermission}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            title="Enable browser pop-up notifications"
          >
            Enable browser alerts
          </button>
        </div>
      </div>

      {/* List */}
      {notifications.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-gray-200 py-16 text-center dark:border-gray-700">
          <p className="text-4xl">🔕</p>
          <p className="mt-2 text-sm text-gray-400">No notifications yet.</p>
          <p className="text-xs text-gray-300 dark:text-gray-600">They'll appear here when chores are assigned or completed.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notif) => {
            const meta = TYPE_META[notif.type];
            return (
              <div
                key={notif.id}
                onClick={() => !notif.read && markNotificationRead(notif.id)}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${
                  notif.read
                    ? 'border-gray-100 bg-white dark:border-gray-800 dark:bg-gray-900'
                    : meta.color
                } ${!notif.read ? 'hover:opacity-90' : ''}`}
              >
                {/* Unread dot */}
                <div className="mt-1 flex-shrink-0">
                  {!notif.read ? (
                    <span className="flex h-2.5 w-2.5 rounded-full bg-indigo-500" />
                  ) : (
                    <span className="flex h-2.5 w-2.5 rounded-full bg-transparent" />
                  )}
                </div>

                {/* Icon */}
                <span className="text-xl flex-shrink-0">{meta.icon}</span>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${notif.read ? 'text-gray-600 dark:text-gray-400' : 'font-semibold text-gray-900 dark:text-white'}`}>
                    {notif.message}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      notif.type === 'chore_done'
                        ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
                        : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'
                    }`}>
                      {meta.label}
                    </span>
                    <span className="text-xs text-gray-400">{timeAgo(notif.createdAt)}</span>
                  </div>
                </div>

                {/* Action link */}
                {notif.type === 'chore_done' && (
                  <Link
                    href="/"
                    onClick={(e) => e.stopPropagation()}
                    className="flex-shrink-0 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
                  >
                    Approve →
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
