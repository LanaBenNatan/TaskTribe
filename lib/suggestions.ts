import { Child, Chore, ChoreType } from './types';

/**
 * For a given chore type, suggest the child who should do it next.
 * Logic: pick the child who last did this chore the longest time ago
 * (or has never done it). Ties are broken by fewest total chores.
 */
export function suggestChildForChore(
  choreType: ChoreType,
  children: Child[],
  chores: Chore[]
): Child | null {
  if (children.length === 0) return null;

  const relevantChores = chores.filter((c) => c.type === choreType && c.status === 'approved');

  // Find last approved date for each child for this chore
  const lastDoneMap: Record<string, number> = {};
  for (const child of children) {
    const childChores = relevantChores.filter((c) => c.childId === child.id);
    if (childChores.length === 0) {
      lastDoneMap[child.id] = 0; // never done — highest priority
    } else {
      const latest = Math.max(...childChores.map((c) => new Date(c.approvedAt!).getTime()));
      lastDoneMap[child.id] = latest;
    }
  }

  // Sort: lowest timestamp (done longest ago / never) first
  const sorted = [...children].sort((a, b) => {
    const diff = lastDoneMap[a.id] - lastDoneMap[b.id];
    if (diff !== 0) return diff;
    // Tiebreak: fewest total approved chores
    const aTotal = chores.filter((c) => c.childId === a.id && c.status === 'approved').length;
    const bTotal = chores.filter((c) => c.childId === b.id && c.status === 'approved').length;
    return aTotal - bTotal;
  });

  return sorted[0];
}

/**
 * Get a general fairness score per child.
 * Returns sorted list with # of approved chores per child.
 */
export function getChoreBalance(
  children: Child[],
  chores: Chore[]
): Array<{ child: Child; total: number }> {
  return children
    .map((child) => ({
      child,
      total: chores.filter((c) => c.childId === child.id && c.status === 'approved').length,
    }))
    .sort((a, b) => a.total - b.total);
}
