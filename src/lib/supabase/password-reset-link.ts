export type SupabaseRecoveryRedirect = {
  accessToken: string;
  refreshToken: string;
};

export function getSupabaseRecoveryRedirectTo(appUrl: string) {
  const redirect = new URL("/sign-in", appUrl);
  redirect.searchParams.set("recovery", "1");
  return redirect.toString();
}

export function parseSupabaseRecoveryFragment(hash: string): SupabaseRecoveryRedirect | null {
  const params = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash);
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");

  if (params.get("type") !== "recovery" || !accessToken || !refreshToken) return null;

  return { accessToken, refreshToken };
}

export function isSupabaseRecoveryFresh(sentAt: string | undefined, now = Date.now()) {
  if (!sentAt) return false;
  const sentAtMs = Date.parse(sentAt);
  return Number.isFinite(sentAtMs) && sentAtMs <= now && now - sentAtMs <= 10 * 60_000;
}
