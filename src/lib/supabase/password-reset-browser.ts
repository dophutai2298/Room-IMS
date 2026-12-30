"use client";

import { createClient } from "@supabase/supabase-js";

import { parseSupabaseRecoveryFragment } from "./password-reset-link";

export { parseSupabaseRecoveryFragment };

export async function getSupabaseRecoveryEmail(accessToken: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) throw new Error("Supabase browser auth is not configured.");

  const client = createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const { data, error } = await client.auth.getUser(accessToken);
  if (error || !data.user?.email) return null;
  return data.user.email;
}
