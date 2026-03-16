export type ChoreType = 'dishwasher' | 'laundry' | 'tidying' | 'sweeping';

export type ChoreStatus = 'assigned' | 'done' | 'approved';

export type NotificationType = 'chore_assigned' | 'chore_done';

export interface Child {
  id: string;
  name: string;
  color: string;
}

export interface Chore {
  id: string;
  type: ChoreType;
  childId: string;
  status: ChoreStatus;
  assignedAt: string;
  completedAt?: string;
  approvedAt?: string;
}

export interface AppNotification {
  id: string;
  type: NotificationType;
  choreId: string;
  childId: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export const CHORE_LABELS: Record<ChoreType, string> = {
  dishwasher: 'Dishwasher',
  laundry: 'Laundry',
  tidying: 'Tidy Living Room',
  sweeping: 'Sweep the Floor',
};

export const CHORE_ICONS: Record<ChoreType, string> = {
  dishwasher: '🍽️',
  laundry: '🧺',
  tidying: '🛋️',
  sweeping: '🧹',
};

export const CHORE_TYPES: ChoreType[] = ['dishwasher', 'laundry', 'tidying', 'sweeping'];

export const DEFAULT_CHILDREN: Child[] = [
  { id: '1', name: 'Child 1', color: 'bg-indigo-500' },
  { id: '2', name: 'Child 2', color: 'bg-pink-500' },
  { id: '3', name: 'Child 3', color: 'bg-amber-500' },
];
