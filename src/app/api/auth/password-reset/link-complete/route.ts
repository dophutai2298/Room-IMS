import { getAppBackend } from "@/lib/backend/selection";
import { supabasePasswordResetHandlers } from "@/lib/supabase/password-reset-http";

export const dynamic = "force-dynamic";

export const POST = (request: Request) => getAppBackend() === "supabase"
  ? supabasePasswordResetHandlers.LINK_COMPLETE(request)
  : Response.json({
      ok: false,
      error: {
        kind: "unavailable",
        code: "PASSWORD_RESET_LINK_UNAVAILABLE",
        message: "Password reset links are available only with the Supabase backend.",
        status: 503,
      },
    }, { status: 503 });
