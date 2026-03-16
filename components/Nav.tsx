'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { useAuth } from '@/lib/auth';

const parentLinks = [
  { href: '/', label: 'Dashboard', icon: '🏠' },
  { href: '/assign', label: 'Assign', icon: '➕' },
  { href: '/child', label: 'Kids View', icon: '👦' },
  { href: '/history', label: 'History', icon: '📋' },
  { href: '/notifications', label: 'Alerts', icon: '🔔' },
  { href: '/settings', label: 'Settings', icon: '⚙️' },
];

const kidLinks = [
  { href: '/child', label: 'My Chores', icon: '👦' },
  { href: '/notifications', label: 'Alerts', icon: '🔔' },
];

export default function Nav() {
  const pathname = usePathname();
  const { chores, unreadCount } = useStore();
  const { isParent, pinSet, lock } = useAuth();
  const pendingApprovals = chores.filter((c) => c.status === 'done').length;

  const links = isParent ? parentLinks : kidLinks;

  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href={isParent ? '/' : '/child'} className="flex items-center gap-2">
          <span className="text-2xl">🧹</span>
          <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">ChoreBoard</span>
        </Link>
        <nav className="flex items-center gap-1">
          {links.map((link) => {
            const isActive = pathname === link.href;
            const showBadge =
              (link.href === '/' && pendingApprovals > 0) ||
              (link.href === '/notifications' && unreadCount > 0);
            const badgeCount = link.href === '/' ? pendingApprovals : unreadCount;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                }`}
              >
                <span>{link.icon}</span>
                <span className="hidden sm:inline">{link.label}</span>
                {showBadge && (
                  <span className={`absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                    link.href === '/' ? 'bg-red-500' : 'bg-indigo-500'
                  }`}>
                    {badgeCount > 9 ? '9+' : badgeCount}
                  </span>
                )}
              </Link>
            );
          })}

          {isParent && pinSet ? (
            <button
              onClick={lock}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
              title="Lock parent mode"
            >
              <span>🔒</span>
              <span className="hidden sm:inline">Lock</span>
            </button>
          ) : !isParent ? (
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300"
            >
              <span>🔓</span>
              <span className="hidden sm:inline">Parent</span>
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
