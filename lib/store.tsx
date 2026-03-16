'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Child, Chore, ChoreType, ChoreStatus, AppNotification, NotificationType, CHORE_LABELS, CHORE_ICONS } from './types';
import { supabase } from './supabase';

const COLORS = ['bg-indigo-500', 'bg-pink-500', 'bg-amber-500', 'bg-teal-500', 'bg-purple-500', 'bg-rose-500'];

// Raw Supabase row shapes
interface ChildRow { id: string; name: string; color: string; created_at: string }
interface ChoreRow { id: string; type: string; child_id: string; status: string; assigned_at: string; completed_at: string | null; approved_at: string | null }
interface NotificationRow { id: string; type: string; chore_id: string; child_id: string; message: string; read: boolean; created_at: string }

function mapChild(row: ChildRow): Child {
  return { id: row.id, name: row.name, color: row.color };
}

function mapChore(row: ChoreRow): Chore {
  return {
    id: row.id,
    type: row.type as ChoreType,
    childId: row.child_id,
    status: row.status as ChoreStatus,
    assignedAt: row.assigned_at,
    completedAt: row.completed_at ?? undefined,
    approvedAt: row.approved_at ?? undefined,
  };
}

function mapNotification(row: NotificationRow): AppNotification {
  return {
    id: row.id,
    type: row.type as NotificationType,
    choreId: row.chore_id,
    childId: row.child_id,
    message: row.message,
    read: row.read,
    createdAt: row.created_at,
  };
}

function fireBrowserNotification(message: string) {
  if (typeof window === 'undefined') return;
  if (Notification.permission === 'granted') {
    new Notification('ChoreBoard 🧹', { body: message, icon: '/favicon.ico' });
  }
}

interface StoreState {
  children: Child[];
  chores: Chore[];
  notifications: AppNotification[];
  unreadCount: number;
  loading: boolean;
  addChild: (name: string) => Promise<void>;
  removeChild: (id: string) => Promise<void>;
  updateChildName: (id: string, name: string) => Promise<void>;
  assignChore: (childId: string, type: ChoreType) => Promise<void>;
  markDone: (choreId: string) => Promise<void>;
  approveChore: (choreId: string) => Promise<void>;
  deleteChore: (choreId: string) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  requestBrowserPermission: () => Promise<void>;
}

const StoreContext = createContext<StoreState | null>(null);

export function StoreProvider({ children: reactChildren }: { children: ReactNode }) {
  const [children, setChildren] = useState<Child[]>([]);
  const [chores, setChores] = useState<Chore[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    // Request browser notification permission once
    if (typeof window !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    async function init() {
      const [{ data: childRows }, { data: choreRows }, { data: notifRows }] = await Promise.all([
        supabase.from('children').select('*').order('created_at'),
        supabase.from('chores').select('*').order('assigned_at', { ascending: false }),
        supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(50),
      ]);
      if (childRows) setChildren((childRows as ChildRow[]).map(mapChild));
      if (choreRows) setChores((choreRows as ChoreRow[]).map(mapChore));
      if (notifRows) setNotifications((notifRows as NotificationRow[]).map(mapNotification));
      setLoading(false);
    }

    init();

    // Real-time subscriptions — refresh both tables on any change
    const channel = supabase
      .channel('db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'children' }, async () => {
        const { data } = await supabase.from('children').select('*').order('created_at');
        if (data) setChildren((data as ChildRow[]).map(mapChild));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chores' }, async () => {
        const { data } = await supabase.from('chores').select('*').order('assigned_at', { ascending: false });
        if (data) setChores((data as ChoreRow[]).map(mapChore));
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications' }, async (payload) => {
        const row = payload.new as NotificationRow;
        const notif = mapNotification(row);
        setNotifications((prev) => [notif, ...prev]);
        fireBrowserNotification(notif.message);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'notifications' }, async () => {
        const { data } = await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(50);
        if (data) setNotifications((data as NotificationRow[]).map(mapNotification));
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);;

  // Helpers to re-fetch immediately after mutations (real-time is a bonus, not a requirement)
  const refreshChildren = async () => {
    const { data } = await supabase.from('children').select('*').order('created_at');
    if (data) setChildren((data as ChildRow[]).map(mapChild));
  };

  const refreshChores = async () => {
    const { data } = await supabase.from('chores').select('*').order('assigned_at', { ascending: false });
    if (data) setChores((data as ChoreRow[]).map(mapChore));
  };

  const refreshNotifications = async () => {
    const { data } = await supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(50);
    if (data) setNotifications((data as NotificationRow[]).map(mapNotification));
  };

  const createNotification = async (type: NotificationType, choreId: string, childId: string, message: string) => {
    await supabase.from('notifications').insert({ type, chore_id: choreId, child_id: childId, message });
    await refreshNotifications();
  };

  const addChild = async (name: string) => {
    const color = COLORS[children.length % COLORS.length];
    const { error } = await supabase.from('children').insert({ name, color });
    if (error) { console.error('addChild error:', error); return; }
    await refreshChildren();
  };

  const removeChild = async (id: string) => {
    const { error } = await supabase.from('children').delete().eq('id', id);
    if (error) { console.error('removeChild error:', error); return; }
    await refreshChildren();
  };

  const updateChildName = async (id: string, name: string) => {
    const { error } = await supabase.from('children').update({ name }).eq('id', id);
    if (error) { console.error('updateChildName error:', error); return; }
    await refreshChildren();
  };

  const assignChore = async (childId: string, type: ChoreType) => {
    const { data, error } = await supabase.from('chores').insert({ child_id: childId, type, status: 'assigned' }).select().single();
    if (error) { console.error('assignChore error:', error); return; }
    await refreshChores();
    const child = children.find((c) => c.id === childId);
    if (child && data) {
      await createNotification('chore_assigned', data.id, childId,
        `${child.name}, you have a new chore: ${CHORE_LABELS[type]} ${CHORE_ICONS[type]}`);
    }
  };

  const markDone = async (choreId: string) => {
    const { error } = await supabase.from('chores').update({ status: 'done', completed_at: new Date().toISOString() }).eq('id', choreId);
    if (error) { console.error('markDone error:', error); return; }
    await refreshChores();
    const chore = chores.find((c) => c.id === choreId);
    const child = children.find((c) => c.id === chore?.childId);
    if (chore && child) {
      await createNotification('chore_done', choreId, child.id,
        `${child.name} finished ${CHORE_LABELS[chore.type]} ${CHORE_ICONS[chore.type]} — waiting for your approval! ✅`);
    }
  };

  const approveChore = async (choreId: string) => {
    const { error } = await supabase.from('chores').update({ status: 'approved', approved_at: new Date().toISOString() }).eq('id', choreId);
    if (error) { console.error('approveChore error:', error); return; }
    await refreshChores();
  };

  const deleteChore = async (choreId: string) => {
    const { error } = await supabase.from('chores').delete().eq('id', choreId);
    if (error) { console.error('deleteChore error:', error); return; }
    await refreshChores();
  };

  const markNotificationRead = async (id: string) => {
    await supabase.from('notifications').update({ read: true }).eq('id', id);
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = async () => {
    await supabase.from('notifications').update({ read: true }).eq('read', false);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const requestBrowserPermission = async () => {
    if (typeof window !== 'undefined') {
      await Notification.requestPermission();
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <p className="text-4xl">🧹</p>
          <p className="mt-2 text-sm text-gray-400 animate-pulse">Loading ChoreBoard…</p>
        </div>
      </div>
    );
  }

  return (
    <StoreContext.Provider
      value={{ children, chores, notifications, unreadCount, loading, addChild, removeChild, updateChildName, assignChore, markDone, approveChore, deleteChore, markNotificationRead, markAllNotificationsRead, requestBrowserPermission }}
    >
      {reactChildren}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreState {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
