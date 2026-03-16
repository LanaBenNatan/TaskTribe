'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import ParentGate from '@/components/ParentGate';

const DIGITS = ['1','2','3','4','5','6','7','8','9','','0','⌫'];

function PinPad({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="flex justify-center gap-4 mb-4">
        {[0,1,2,3].map(i => (
          <div key={i} className={`h-4 w-4 rounded-full border-2 transition-all ${
            i < value.length ? 'border-indigo-600 bg-indigo-600' : 'border-gray-300 dark:border-gray-600'
          }`} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {DIGITS.map((d, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              if (d === '⌫') onChange(value.slice(0, -1));
              else if (d && value.length < 4) onChange(value + d);
            }}
            disabled={!d}
            className={`h-12 rounded-xl text-lg font-semibold transition-all ${
              !d ? 'invisible' :
              d === '⌫' ? 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300' :
              'bg-white border border-gray-200 text-gray-900 hover:bg-indigo-50 dark:bg-gray-900 dark:border-gray-700 dark:text-white'
            } disabled:opacity-40`}
          >{d}</button>
        ))}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { children, addChild, removeChild, updateChildName } = useStore();
  const { pinSet, setParentPin } = useAuth();
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [pinStep, setPinStep] = useState<'idle' | 'enter' | 'confirm'>('idle');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinSuccess, setPinSuccess] = useState(false);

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
    <ParentGate>
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
      <p className="mb-8 text-sm text-gray-500 dark:text-gray-400">Manage kids and parent PIN.</p>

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

      {/* Parent PIN */}
      <section className="mt-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">Parent PIN</h2>
        {pinSuccess && (
          <p className="mb-3 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
            ✓ PIN saved successfully!
          </p>
        )}
        {pinStep === 'idle' && (
          <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
            <div>
              <p className="font-medium text-gray-900 dark:text-white">
                {pinSet ? '🔒 PIN is set' : '🔓 No PIN set'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {pinSet ? 'Kids cannot access parent pages.' : 'Set a PIN to protect parent pages from kids.'}
              </p>
            </div>
            <button
              onClick={() => { setPinStep('enter'); setNewPin(''); setConfirmPin(''); setPinError(''); setPinSuccess(false); }}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {pinSet ? 'Change PIN' : 'Set PIN'}
            </button>
          </div>
        )}
        {pinStep === 'enter' && (
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
            <p className="mb-4 text-center text-sm font-medium text-gray-700 dark:text-gray-300">Enter new 4-digit PIN</p>
            <PinPad value={newPin} onChange={(v) => {
              setNewPin(v);
              if (v.length === 4) setPinStep('confirm');
            }} />
            <button onClick={() => setPinStep('idle')} className="mt-4 w-full text-center text-sm text-gray-400 hover:text-gray-600">Cancel</button>
          </div>
        )}
        {pinStep === 'confirm' && (
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">
            <p className="mb-4 text-center text-sm font-medium text-gray-700 dark:text-gray-300">Confirm PIN</p>
            {pinError && <p className="mb-3 text-center text-sm text-red-500">{pinError}</p>}
            <PinPad value={confirmPin} onChange={async (v) => {
              setConfirmPin(v);
              if (v.length === 4) {
                if (v === newPin) {
                  await setParentPin(newPin);
                  setPinStep('idle');
                  setPinSuccess(true);
                  setTimeout(() => setPinSuccess(false), 3000);
                } else {
                  setPinError('PINs do not match, try again.');
                  setConfirmPin('');
                  setTimeout(() => setPinError(''), 2000);
                }
              }
            }} />
            <button onClick={() => { setPinStep('enter'); setConfirmPin(''); setPinError(''); }} className="mt-4 w-full text-center text-sm text-gray-400 hover:text-gray-600">Back</button>
          </div>
        )}
      </section>
    </div>
    </ParentGate>
  );
}
