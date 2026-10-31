import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export type UploadAccess = "ok" | "login" | "upgrade";

/**
 * Asks the server whether the current user may upload diagnostic photos (PRO+).
 * UX pre-check only — the storage policy enforces the same rule on the server.
 */
export async function checkDiagnosticUploadAccess(): Promise<UploadAccess> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return "login";
  const { data, error } = await supabase.rpc("current_user_has_plan", { _required: "pro" });
  if (error) {
    console.error("Plan check error:", error);
    return "upgrade";
  }
  return data === true ? "ok" : "upgrade";
}

/** True when a storage/API error means the server refused for lack of plan. */
export function isPlanRefusal(err: unknown): boolean {
  const e = err as { message?: string; statusCode?: string | number; status?: number } | null;
  const msg = (e?.message || "").toLowerCase();
  return (
    String(e?.statusCode) === "403" ||
    e?.status === 403 ||
    msg.includes("row-level security") ||
    msg.includes("exclusivo para assinantes")
  );
}

export function showUpgradeToast(navigate: (path: string) => void) {
  toast.error("Envio de fotos é exclusivo para assinantes PRO.", {
    action: { label: "Ver planos", onClick: () => navigate("/planos") },
    duration: 8000,
  });
}

export function showLoginToast(navigate: (path: string) => void) {
  toast.error("Faça login para enviar fotos.", {
    action: { label: "Entrar", onClick: () => navigate("/login") },
  });
}
