import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  '';

function isValidSupabaseUrl(value) {
  if (!value) return false;
  const lower = value.toLowerCase();
  if (
    lower.includes('your-project') ||
    lower.includes('xxxxxxxx') ||
    lower.includes('placeholder')
  ) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidSupabaseKey(value) {
  if (!value) return false;
  const lower = value.toLowerCase();
  return (
    !lower.includes('your-supabase') &&
    !lower.includes('xxxxxxxx') &&
    !lower.includes('placeholder')
  );
}

export const isSupabaseConfigured =
  isValidSupabaseUrl(supabaseUrl) && isValidSupabaseKey(supabaseAnonKey);

let client = null;
if (isSupabaseConfigured) {
  try {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'medistock-supabase-auth',
      },
    });
  } catch {
    client = null;
  }
}

export const supabase = client;
export const isSupabaseClientReady = Boolean(client);
