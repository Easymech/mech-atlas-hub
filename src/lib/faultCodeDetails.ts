import { supabase } from "@/integrations/supabase/client";

/**
 * Columns readable by everyone. Technical columns (causes, tests, solutions,
 * step-by-step, tools, impact, repair time) are only returned by the server
 * to subscribers with an active ELITE plan via `get_fault_code_details`.
 */
export const FAULT_CODE_BASIC_COLUMNS =
  "id,code,brand,model,machine_type,system,description,severity,risk_level,module,code_type,data_source";

const TECHNICAL_EMPTY = {
  probable_causes: null,
  recommended_tests: null,
  solutions: null,
  symptoms: null,
  step_by_step_diagnosis: null,
  tools_needed: null,
  impact: null,
  repair_time: null,
};

/** Merges server-authorized technical details into basic rows (empty when not entitled). */
export async function attachTechnicalDetails<T extends { id: string }>(rows: T[]) {
  const base = rows.map((r) => ({ ...TECHNICAL_EMPTY, ...r }));
  if (base.length === 0) return base;

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) return base;

  const { data, error } = await supabase.rpc("get_fault_code_details", {
    _ids: base.map((r) => r.id),
  });
  if (error || !data) return base;

  const byId = new Map(data.map((d) => [d.id, d]));
  return base.map((r) => {
    const d = byId.get(r.id);
    return d ? { ...r, ...d } : r;
  });
}
