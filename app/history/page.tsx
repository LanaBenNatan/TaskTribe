'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import ChoreCard from '@/components/ChoreCard';
import { CHORE_LABELS, CHORE_TYPES, ChoreType } from '@/lib/types';
import ParentGate from '@/components/ParentGate';

export default function HistoryPage() {
  const { children, chores } = useStore();
  const [filterChild, setFilterChild] = useState<string>('all');
  const [filterType, setFilterType] = useState<ChoreType | 'all'>('all');

  const approved = chores
    .filter((c) => c.status === 'approved')
    .filter((c) => filterChild === 'all' || c.childId === filterChild)
    .filter((c) => filterType === 'all' || c.type === filterType)
    .sort((a, b) => new Date(b.approvedAt!).getTime() - new Date(a.approvedAt!).getTime());

  const getChild = (id: string) => children.find((c) => c.id === id);

  return (
    <ParentGate>
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">Chore History</h1>
      <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">{approved.length} approved chore{approved.length !== 1 ? 's' : ''}</p>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-3">
        <select
          value={filterChild}
          onChange={(e) => setFilterChild(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
        >
          <option value="all">All kids</option>
          {children.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as ChoreType | 'all')}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300"
        >
          <option value="all">All chores</option>
          {CHORE_TYPES.map((t) => (
            <option key={t} value={t}>{CHORE_LABELS[t]}</option>
          ))}
        </select>
      </div>

      {approved.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-gray-200 py-16 text-center dark:border-gray-700">
          <p className="text-4xl">📋</p>
          <p className="mt-2 text-sm text-gray-400">No history yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {approved.map((chore) => {
            const child = getChild(chore.childId);
            if (!child) return null;
            return <ChoreCard key={chore.id} chore={chore} child={child} showActions="none" />;
          })}
        </div>
      )}
    </div>
    </ParentGate>
  );
}
