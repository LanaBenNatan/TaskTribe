'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';

export default function SettingsPage() {
  const { children, addChild, removeChild, updateChildName } = useStore();
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addChild(newName.trim());
    setNewName('');
  };

  const startEdit = (id: string, name: string) => {
    setEditingId(id);
    setEditingName(name);
  };

  const saveEdit = (id: string) => {
    if (editingName.trim()) updateChildName(id, editingName.trim());
    setEditingId(null);
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
      <p className="mb-8 text-sm text-gray-500 dark:text-gray-400">Manage kids in the family.</p>

      {/* Current kids */}
      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Kids</h2>
        <div className="space-y-3">
          {children.map((child) => (
            <div key={child.id} className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
              <div className="flex items-center gap-3">
                <span className={`h-8 w-8 rounded-full ${child.color} flex items-center justify-center text-white text-sm font-bold`}>
                  {child.name.charAt(0).toUpperCase()}
                </span>
                {editingId === child.id ? (
                  <input
                    autoFocus
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={() => saveEdit(child.id)}
                    onKeyDown={(e) => e.key === 'Enter' && saveEdit(child.id)}
                    className="rounded-lg border border-indigo-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-gray-800 dark:text-white"
                  />
                ) : (
                  <span className="font-medium text-gray-900 dark:text-white">{child.name}</span>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => startEdit(child.id, child.name)}
                  className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
                  title="Edit name"
                >
                  ✏️
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Remove ${child.name}?`)) removeChild(child.id);
                  }}
                  className="rounded-lg p-2 text-red-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                  title="Remove"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
          {children.length === 0 && (
            <p className="text-sm text-gray-400">No kids yet. Add one below.</p>
          )}
        </div>
      </section>

      {/* Add kid */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Add a Kid</h2>
        <form onSubmit={handleAdd} className="flex gap-3">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Child's name"
            className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
          />
          <button
            type="submit"
            disabled={!newName.trim()}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Add
          </button>
        </form>
      </section>
    </div>
  );
}
