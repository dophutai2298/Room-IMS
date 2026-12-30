import assert from "node:assert/strict";
import test from "node:test";

import {
  getSupabaseRecoveryRedirectTo,
  isSupabaseRecoveryFresh,
  parseSupabaseRecoveryFragment,
} from "./password-reset-link";

test("password recovery callback uses a dedicated sign-in redirect", () => {
  assert.equal(
    getSupabaseRecoveryRedirectTo("http://localhost:3000"),
    "http://localhost:3000/sign-in?recovery=1",
  );
});

test("password recovery callback extracts only a recovery session", () => {
  assert.deepEqual(
    parseSupabaseRecoveryFragment(
      "#access_token=recovery-access&refresh_token=recovery-refresh&type=recovery",
    ),
    { accessToken: "recovery-access", refreshToken: "recovery-refresh" },
  );

  assert.equal(
    parseSupabaseRecoveryFragment(
      "#access_token=ordinary-access&refresh_token=ordinary-refresh&type=magiclink",
    ),
    null,
  );
  assert.equal(parseSupabaseRecoveryFragment("#type=recovery&error=access_denied"), null);
});

test("password recovery access is limited to ten minutes from the email request", () => {
  const now = Date.parse("2026-12-29T10:10:00.000Z");
  assert.equal(isSupabaseRecoveryFresh("2026-12-29T10:00:00.000Z", now), true);
  assert.equal(isSupabaseRecoveryFresh("2026-12-29T09:59:59.999Z", now), false);
  assert.equal(isSupabaseRecoveryFresh("2026-12-29T10:10:01.000Z", now), false);
  assert.equal(isSupabaseRecoveryFresh(undefined, now), false);
});
