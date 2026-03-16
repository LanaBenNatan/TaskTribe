import { createClient } from '@supabase/supabase-js';

// Fallbacks allow `next build` to succeed before env vars are configured.
// Replace the values in .env.local with your real Supabase project credentials.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
