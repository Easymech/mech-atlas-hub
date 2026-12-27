import { createClient } from "npm:@supabase/supabase-js@2";

type Plan = "free" | "pro" | "elite";

/**
 * Validates the caller's session and checks the subscription on the server.
 * Returns the user id, or a ready-to-send error Response (401/403).
 */
export async function requirePlan(
  req: Request,
  required: Plan,
  corsHeaders: Record<string, string>,
): Promise<{ userId: string; supabase: ReturnType<typeof createClient> } | Response> {
  const json = (status: number, error: string, code: string) =>
    new Response(JSON.stringify({ error, code }), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return json(401, "Faça login para usar este recurso.", "unauthenticated");
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );

  const token = authHeader.replace("Bearer ", "");
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
  const userId = claimsData?.claims?.sub;
  if (claimsError || !userId || claimsData?.claims?.role !== "authenticated") {
    return json(401, "Faça login para usar este recurso.", "unauthenticated");
  }

  const { data: allowed, error } = await supabase.rpc("current_user_has_plan", {
    _required: required,
  });
  if (error) {
    console.error("[requirePlan] plan check failed:", error.message);
    return json(500, "Não foi possível verificar sua assinatura. Tente novamente.", "plan_check_failed");
  }
  if (!allowed) {
    const label = required === "elite" ? "ELITE" : "PRO";
    return json(403, `Recurso exclusivo para assinantes ${label}. Assine em /planos.`, "plan_required");
  }

  return { userId, supabase };
}
