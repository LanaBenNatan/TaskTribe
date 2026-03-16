'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { CHORE_LABELS, CHORE_ICONS, CHORE_TYPES, ChoreType } from '@/lib/types';
import { suggestChildForChore } from '@/lib/suggestions';
import ParentGate from '@/components/ParentGate';

function AssignForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { children, chores, assignChore } = useStore();

  const [childId, setChildId] = useState(searchParams.get('childId') ?? '');
  const [choreType, setChoreType] = useState<ChoreType>((searchParams.get('type') as ChoreType) ?? 'dishwasher');

  useEffect(() => {
    if (!childId && children.length > 0) setChildId(children[0].id);
  }, [children, childId]);

  const suggested = suggestChildForChore(choreType, children, chores);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!childId) return;
    assignChore(childId, choreType);
    router.push('/');
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">Assign a Chore</h1>
      <p className="mb-8 text-sm text-gray-500 dark:text-gray-400">Pick a child and a chore to assign.</p>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        {/* Chore type */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">Chore Type</label>
          <div className="grid grid-cols-2 gap-3">
            {CHORE_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setChoreType(type)}
                className={`flex items-center gap-2 rounded-xl border-2 p-3 text-sm font-medium transition-all ${
                  choreType === type
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'border-gray-200 text-gray-700 hover:border-indigo-200 dark:border-gray-700 dark:text-gray-300'
                }`}
              >
                <span className="text-xl">{CHORE_ICONS[type]}</span>
                <span>{CHORE_LABELS[type]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Suggested child callout */}
        {suggested && (
          <div className="flex items-center gap-3 rounded-xl bg-indigo-50 p-3 dark:bg-indigo-950">
            <span className="text-xl">💡</span>
            <p className="text-sm text-indigo-700 dark:text-indigo-300">
              Based on history, <strong>{suggested.name}</strong> should do this chore next.
            </p>
          </div>
        )}

        {/* Child selector */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">Assign to</label>
          {children.length === 0 ? (
            <p className="text-sm text-gray-400">No kids yet. Add them in Settings.</p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {children.map((child) => (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => setChildId(child.id)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold text-white transition-all ${child.color} ${
                    childId === child.id ? 'ring-2 ring-offset-2 ring-indigo-500' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {child.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={!childId}
            className="flex-1 rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Assign Chore
          </button>
          <button
            type="button"
            onClick={() => router.push('/')}
            className="rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AssignPage() {
  return (
    <ParentGate>
      <Suspense>
        <AssignForm />
      </Suspense>
    </ParentGate>
  );
}
