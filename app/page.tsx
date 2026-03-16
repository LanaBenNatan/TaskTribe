'use client';

import { useStore } from '@/lib/store';
import ChoreCard from '@/components/ChoreCard';
import { CHORE_ICONS, CHORE_LABELS, CHORE_TYPES } from '@/lib/types';
import { suggestChildForChore, getChoreBalance } from '@/lib/suggestions';
import ParentGate from '@/components/ParentGate';
import Link from 'next/link';

export default function DashboardPage() {
  const { children, chores, approveChore, deleteChore } = useStore();

  const pendingApproval = chores.filter((c) => c.status === 'done');
  const activeTasks = chores.filter((c) => c.status === 'assigned');
  const balance = getChoreBalance(children, chores);
  const maxChores = Math.max(...balance.map((b) => b.total), 1);

  const getChild = (id: string) => children.find((c) => c.id === id);

  return (
    <ParentGate>
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Parent Dashboard</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage and approve chores</p>
        </div>
        <Link
          href="/assign"
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          + Assign Chore
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Active Tasks', value: activeTasks.length, color: 'text-indigo-600' },
          { label: 'Awaiting Approval', value: pendingApproval.length, color: 'text-yellow-600' },
          { label: 'Approved', value: chores.filter((c) => c.status === 'approved').length, color: 'text-green-600' },
          { label: 'Kids', value: children.length, color: 'text-pink-600' },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{s.label}</p>
            <p className={`mt-1 text-3xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Pending approvals */}
      {pendingApproval.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
            <span className="h-2 w-2 rounded-full bg-yellow-400"></span>
            Waiting for Your Approval ({pendingApproval.length})
          </h2>
          <div className="space-y-3">
            {pendingApproval.map((chore) => {
              const child = getChild(chore.childId);
              if (!child) return null;
              return (
                <ChoreCard
                  key={chore.id}
                  chore={chore}
                  child={child}
                  showActions="parent"
                  onApprove={() => approveChore(chore.id)}
                  onDelete={() => deleteChore(chore.id)}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Active tasks */}
      {activeTasks.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
            <span className="h-2 w-2 rounded-full bg-indigo-400"></span>
            Active Tasks ({activeTasks.length})
          </h2>
          <div className="space-y-3">
            {activeTasks.map((chore) => {
              const child = getChild(chore.childId);
              if (!child) return null;
              return (
                <ChoreCard
                  key={chore.id}
                  chore={chore}
                  child={child}
                  showActions="parent"
                  onDelete={() => deleteChore(chore.id)}
                />
              );
            })}
          </div>
        </section>
      )}

      {activeTasks.length === 0 && pendingApproval.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-gray-200 py-12 text-center dark:border-gray-700">
          <p className="text-4xl">🎉</p>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">No active chores right now.</p>
          <Link href="/assign" className="mt-3 inline-block text-sm font-semibold text-indigo-600 hover:underline">
            Assign one →
          </Link>
        </div>
      )}

      {/* Suggestions */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">💡 Suggested Next Assignment</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {CHORE_TYPES.map((type) => {
            const suggested = suggestChildForChore(type, children, chores);
            return (
              <div key={type} className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{CHORE_ICONS[type]}</span>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{CHORE_LABELS[type]}</p>
                    {suggested ? (
                      <p className="text-xs text-gray-500">
                        Suggest: <span className="font-semibold">{suggested.name}</span>
                      </p>
                    ) : (
                      <p className="text-xs text-gray-400">No kids yet</p>
                    )}
                  </div>
                </div>
                {suggested && (
                  <Link
                    href={`/assign?childId=${suggested.id}&type=${type}`}
                    className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300"
                  >
                    Assign →
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Fairness balance */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">⚖️ Chore Balance</h2>
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
          {children.length === 0 ? (
            <p className="text-sm text-gray-400">Add kids in Settings to see the balance.</p>
          ) : (
            <div className="space-y-4">
              {balance.map(({ child, total }) => (
                <div key={child.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-700 dark:text-gray-300">{child.name}</span>
                    <span className="text-gray-400">{total} done</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                    <div
                      className={`h-3 rounded-full transition-all ${child.color}`}
                      style={{ width: `${(total / maxChores) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
    </ParentGate>
  );
}
