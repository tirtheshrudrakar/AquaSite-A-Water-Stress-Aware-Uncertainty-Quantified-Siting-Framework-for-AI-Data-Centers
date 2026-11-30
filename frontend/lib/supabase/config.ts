export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

/**
 * Returns Supabase public URL and anon/publishable key when configured,
 * or null if environment variables have not been set yet.
 */
export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )?.trim();

  if (!url || !anonKey) {
    return null;
  }

  return { url, anonKey };
}
