'use client';

import { createContext, useContext, useEffect, useRef, useState, useCallback, ReactNode } from 'react';
import { supabase } from './supabase';

const LOCK_TIMEOUT_MS = 10 * 60 * 1000; // 10 minutes
const SESSION_KEY = 'cb_is_parent';

async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode('choreboard-salt-' + pin);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

interface AuthState {
  isParent: boolean;
  pinSet: boolean;
  loading: boolean;
  unlockWithPin: (pin: string) => Promise<boolean>;
  lock: () => void;
  setParentPin: (pin: string) => Promise<void>;
  resetActivity: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isParent, setIsParent] = useState(false);
  const [pinSet, setPinSet] = useState(false);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startLockTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsParent(false);
      sessionStorage.removeItem(SESSION_KEY);
    }, LOCK_TIMEOUT_MS);
  }, []);

  useEffect(() => {
    async function init() {
      const { data } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'parent_pin_hash')
        .maybeSingle();

      if (data) {
        setPinSet(true);
        // Restore parent session if still active
        if (sessionStorage.getItem(SESSION_KEY) === 'true') {
          setIsParent(true);
          startLockTimer();
        }
      } else {
        // No PIN set yet — give parent access so they can configure
        setPinSet(false);
        setIsParent(true);
      }
      setLoading(false);
    }
    init();

    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [startLockTimer]);

  const resetActivity = useCallback(() => {
    if (isParent) startLockTimer();
  }, [isParent, startLockTimer]);

  const unlockWithPin = async (pin: string): Promise<boolean> => {
    const { data } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'parent_pin_hash')
      .maybeSingle();

    if (!data) return false;
    const hash = await hashPin(pin);
    if (hash === data.value) {
      setIsParent(true);
      sessionStorage.setItem(SESSION_KEY, 'true');
      startLockTimer();
      return true;
    }
    return false;
  };

  const lock = () => {
    setIsParent(false);
    sessionStorage.removeItem(SESSION_KEY);
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const setParentPin = async (pin: string) => {
    const hash = await hashPin(pin);
    await supabase.from('settings').upsert({ key: 'parent_pin_hash', value: hash });
    setPinSet(true);
    setIsParent(true);
    sessionStorage.setItem(SESSION_KEY, 'true');
    startLockTimer();
  };

  return (
    <AuthContext.Provider value={{ isParent, pinSet, loading, unlockWithPin, lock, setParentPin, resetActivity }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
