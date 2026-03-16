'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import ChoreCard from '@/components/ChoreCard';
import { CHORE_ICONS, CHORE_TYPES } from '@/lib/types';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function ChildPage() {
  const { children, chores, markDone } = useStore();
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);

  const selectedChild = children.find((c) => c.id === selectedChildId);
  const myChores = chores.filter((c) => c.childId === selectedChildId && c.status === 'assigned');

  // Leaderboard: sort by approved chores descending
  const leaderboard = [...children]
    .map((child) => ({
      child,
      total: chores.filter((c) => c.childId === child.id && c.status === 'approved').length,
    }))
    .sort((a, b) => b.total - a.total);

  const maxTotal = Math.max(...leaderboard.map((e) => e.total), 1);
  const myRank = leaderboard.findIndex((e) => e.child.id === selectedChildId) + 1;
  const myTotal = leaderboard.find((e) => e.child.id === selectedChildId)?.total ?? 0;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">Kids View</h1>
      <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">Select your name to see your chores.</p>

      {/* Child selector */}
      <div className="mb-8 flex flex-wrap gap-3">
        {children.map((child) => (
          <button
            key={child.id}
            onClick={() => setSelectedChildId(child.id)}
            className={`rounded-full px-6 py-3 text-base font-bold text-white transition-all ${child.color} ${
              selectedChildId === child.id ? 'ring-4 ring-offset-2 ring-indigo-400 scale-105' : 'opacity-80 hover:opacity-100'
            }`}
          >
            {child.name}
          </button>
        ))}
      </div>

      {/* Leaderboard */}
      {children.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-lg font-semibold text-gray-900 dark:text-white">🏆 Leaderboard</h2>
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900">
            {leaderboard.map(({ child, total }, index) => {
              const isMe = child.id === selectedChildId;
              const pct = maxTotal === 0 ? 0 : Math.round((total / maxTotal) * 100);
              const byType = CHORE_TYPES.map((type) => ({
                type,
                count: chores.filter((c) => c.childId === child.id && c.status === 'approved' && c.type === type).length,
              }));
              return (
                <div
                  key={child.id}
                  className={`px-5 py-4 transition-colors ${
                    isMe ? 'bg-indigo-50 dark:bg-indigo-950' : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  } ${index !== 0 ? 'border-t border-gray-100 dark:border-gray-800' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    {/* Rank */}
                    <span className="w-7 shrink-0 text-center text-xl">
                      {index < 3 ? MEDALS[index] : <span className="text-sm font-bold text-gray-400">#{index + 1}</span>}
                    </span>

                    {/* Avatar */}
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${child.color}`}>
                      {child.name.charAt(0).toUpperCase()}
                    </span>

                    {/* Name + bar */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-semibold ${isMe ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-800 dark:text-gray-200'}`}>
                          {child.name} {isMe && <span className="text-xs font-normal text-indigo-500">(you)</span>}
                        </span>
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{total} ✓</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                        <div
                          className={`h-2.5 rounded-full transition-all duration-500 ${child.color}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Per-type breakdown */}
                  <div className="mt-3 ml-11 flex flex-wrap gap-2">
                    {byType.map(({ type, count }) => (
                      <span
                        key={type}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                          count > 0
                            ? 'bg-white text-gray-700 shadow-sm ring-1 ring-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:ring-gray-700'
                            : 'bg-gray-50 text-gray-300 dark:bg-gray-900 dark:text-gray-600'
                        }`}
                      >
                        <span>{CHORE_ICONS[type]}</span>
                        <span>{count}</span>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Personal summary when a kid is selected */}
          {selectedChild && (
            <div className={`mt-3 rounded-xl px-4 py-3 text-sm ${
              myRank === 1
                ? 'bg-yellow-50 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200'
                : 'bg-gray-50 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
            }`}>
              {myRank === 1
                ? `🎉 ${selectedChild.name} is leading with ${myTotal} chore${myTotal !== 1 ? 's' : ''}! Keep it up!`
                : `${selectedChild.name} is #${myRank} with ${myTotal} chore${myTotal !== 1 ? 's' : ''} done. ${
                    leaderboard[0].total - myTotal > 0
                      ? `${leaderboard[0].total - myTotal} more to reach 1st place!`
                      : ''
                  }`}
            </div>
          )}
        </section>
      )}

      {/* Chores */}
      {selectedChild && (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            {selectedChild.name}&apos;s Tasks
          </h2>
          {myChores.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-gray-200 py-12 text-center dark:border-gray-700">
              <p className="text-4xl">🎉</p>
              <p className="mt-2 font-semibold text-gray-700 dark:text-gray-300">All done!</p>
              <p className="text-sm text-gray-400">No chores assigned right now.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myChores.map((chore) => (
                <ChoreCard
                  key={chore.id}
                  chore={chore}
                  child={selectedChild}
                  showActions="child"
                  onMarkDone={() => markDone(chore.id)}
                />
              ))}
            </div>
          )}

          {/* Waiting for approval */}
          {chores.filter((c) => c.childId === selectedChildId && c.status === 'done').length > 0 && (
            <div className="mt-6">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Waiting for Parent Approval
              </h3>
              <div className="space-y-3">
                {chores
                  .filter((c) => c.childId === selectedChildId && c.status === 'done')
                  .map((chore) => (
                    <ChoreCard key={chore.id} chore={chore} child={selectedChild} showActions="none" />
                  ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!selectedChild && children.length === 0 && (
        <p className="text-sm text-gray-400">No kids added yet. Ask a parent to add you in Settings.</p>
      )}
    </div>
  );
}
