export function assertServerConfig(env: NodeJS.ProcessEnv = process.env): void {
  const url = URL.canParse(env.NEXT_PUBLIC_SUPABASE_URL ?? '')
    ? new URL(env.NEXT_PUBLIC_SUPABASE_URL!) : null;
  const missing = [
    (!url || !['http:', 'https:'].includes(url.protocol)) && 'NEXT_PUBLIC_SUPABASE_URL',
    !env.SUPABASE_SERVICE_ROLE_KEY?.trim() && 'SUPABASE_SERVICE_ROLE_KEY',
    !/^\d{4}$/.test(env.MECHANIC_PIN ?? '') && 'MECHANIC_PIN',
    (env.MECHANIC_SESSION_SECRET?.trim().length ?? 0) < 32 && 'MECHANIC_SESSION_SECRET',
  ].filter(Boolean);
  if (missing.length) throw new Error(`Missing or invalid server configuration: ${missing.join(', ')}`);
}
