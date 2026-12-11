export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
}

export function getSupabaseConfig(): SupabaseConfig {
  const url = process.env['NEXT_PUBLIC_SUPABASE_URL'] ?? '';
  const anonKey = process.env['NEXT_PUBLIC_SUPABASE_ANON_KEY'] ?? '';
  return {
    url,
    anonKey,
    isConfigured: Boolean(url && anonKey && !url.includes('your-project')),
  };
}

export function createSupabaseRestHeaders(accessToken?: string): HeadersInit {
  const { anonKey } = getSupabaseConfig();
  return {
    apikey: anonKey,
    Authorization: `Bearer ${accessToken || anonKey}`,
    'Content-Type': 'application/json',
  };
}
