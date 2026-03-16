'use client';

import { Chore, Child, CHORE_ICONS, CHORE_LABELS } from '@/lib/types';

interface ChoreCardProps {
  chore: Chore;
  child: Child;
  onMarkDone?: () => void;
  onApprove?: () => void;
  onDelete?: () => void;
  showActions?: 'parent' | 'child' | 'none';
}

const STATUS_BADGE: Record<string, { label: string; classes: string }> = {
  assigned: { label: 'To Do', classes: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
  done: { label: 'Waiting Approval', classes: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' },
  approved: { label: 'Approved ✓', classes: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' },
};

export default function ChoreCard({ chore, child, onMarkDone, onApprove, onDelete, showActions = 'none' }: ChoreCardProps) {
  const badge = STATUS_BADGE[chore.status];

  return (
    <div className="flex items-start justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-900">
      <div className="flex items-start gap-3">
        <span className="text-2xl">{CHORE_ICONS[chore.type]}</span>
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">{CHORE_LABELS[chore.type]}</p>
          <div className="mt-0.5 flex items-center gap-2">
            <span
              className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${child.color} text-white`}
            >
              {child.name}
            </span>
            <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${badge.classes}`}>
              {badge.label}
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-400">
            Assigned {new Date(chore.assignedAt).toLocaleDateString()}
            {chore.completedAt && ` · Done ${new Date(chore.completedAt).toLocaleDateString()}`}
          </p>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2">
        {showActions === 'child' && chore.status === 'assigned' && onMarkDone && (
          <button
            onClick={onMarkDone}
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            Mark Done ✓
          </button>
        )}
        {showActions === 'parent' && chore.status === 'done' && onApprove && (
          <button
            onClick={onApprove}
            className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
          >
            Approve ✓
          </button>
        )}
        {showActions === 'parent' && chore.status !== 'approved' && onDelete && (
          <button
            onClick={onDelete}
            className="text-xs text-red-400 hover:text-red-600"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
}
