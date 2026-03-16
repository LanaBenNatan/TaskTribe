'use client';

import { useState, ReactNode } from 'react';
import { useAuth } from '@/lib/auth';
import Link from 'next/link';

interface Props {
  children: ReactNode;
}

const DIGITS = ['1','2','3','4','5','6','7','8','9','','0','⌫'];

export default function ParentGate({ children }: Props) {
  const { isParent, pinSet, loading, unlockWithPin } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);

  if (loading) return null;
  if (isParent) return <>{children}</>;

  const handleDigit = async (d: string) => {
    if (checking || pin.length >= 4) return;
    const newPin = pin + d;
    setPin(newPin);
    setError(false);

    if (newPin.length === 4) {
      setChecking(true);
      const ok = await unlockWithPin(newPin);
      if (!ok) {
        setError(true);
        setTimeout(() => { setPin(''); setError(false); setChecking(false); }, 700);
      }
    }
  };

  const handleDelete = () => {
    if (checking) return;
    setPin(p => p.slice(0, -1));
    setError(false);
  };

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-4">
      <div className="w-full max-w-xs text-center">
        <p className="text-5xl mb-3">🔐</p>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Parent Access</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">Enter your 4-digit PIN to continue</p>

        {/* PIN dots */}
        <div className={`flex justify-center gap-5 mb-3 transition-transform ${error ? 'translate-x-2' : ''}`}>
          {[0, 1, 2, 3].map(i => (
            <div
              key={i}
              className={`h-5 w-5 rounded-full border-2 transition-all duration-150 ${
                i < pin.length
                  ? error
                    ? 'border-red-500 bg-red-500'
                    : 'border-indigo-600 bg-indigo-600 scale-110'
                  : 'border-gray-300 dark:border-gray-600'
              }`}
            />
          ))}
        </div>

        {error
          ? <p className="text-sm text-red-500 mb-6">Wrong PIN, try again</p>
          : <p className="text-sm text-transparent mb-6">·</p>
        }

        {/* Number pad */}
        <div className="grid grid-cols-3 gap-3">
          {DIGITS.map((d, i) => (
            <button
              key={i}
              onClick={() => d === '⌫' ? handleDelete() : d ? handleDigit(d) : undefined}
              disabled={!d || checking}
              className={`h-16 rounded-2xl text-xl font-semibold transition-all active:scale-95 ${
                !d
                  ? 'invisible'
                  : d === '⌫'
                  ? 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
                  : 'bg-white border border-gray-200 text-gray-900 hover:bg-indigo-50 hover:border-indigo-300 shadow-sm dark:bg-gray-900 dark:border-gray-700 dark:text-white dark:hover:bg-indigo-950'
              } disabled:opacity-40`}
            >
              {d}
            </button>
          ))}
        </div>

        <Link href="/child" className="mt-8 inline-block text-sm text-indigo-500 hover:underline">
          ← Go to Kids View
        </Link>
      </div>
    </div>
  );
}
