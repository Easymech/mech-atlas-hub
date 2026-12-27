import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { FAULT_CODE_BASIC_COLUMNS, attachTechnicalDetails } from "@/lib/faultCodeDetails";
import { literalSearchPattern } from "@/lib/securityInputs";

export interface FaultCode {
  id: string;
  code: string;
  brand: string | null;
  model: string | null;
  machine_type: string | null;
  system: string;
  description: string;
  probable_causes: string[] | null;
  recommended_tests: string[] | null;
  solutions: string[] | null;
  severity: string;
  risk_level: string | null;
  module: string | null;
  code_type: string | null;
  symptoms: string[] | null;
  step_by_step_diagnosis: string[] | null;
  tools_needed: string[] | null;
  impact: string | null;
  repair_time: string | null;
  data_source: "sae_generic" | "manufacturer_verified" | null;
}

interface FaultCodeFilters {
  query?: string;
  brand?: string;
  system?: string;
  machineType?: string;
  codeType?: string;
}

/**
 * Normalizes OCR-detected codes into flexible search tokens.
 * E.g. "SID 22-3" → searches for codes containing "SID 22" AND "3" (FMI part)
 */
function buildSearchFilter(query: string): string {
  const q = query.trim();

  // If query contains a dash like "SID 22-3", split into component + FMI
  const sidPidMatch = q.match(/^(SID|PID|SPN)\s*(\d+)\s*[-/]\s*(\d+)$/i);
  if (sidPidMatch) {
    const [, type, num, fmi] = sidPidMatch;
    // Search broadly: code contains "SID 22" (with or without exact FMI match)
    return `code.ilike.%${type.toUpperCase()} ${num}%`;
  }

  // "MID 128-SID 22-FMI 3" style
  const fullMidMatch = q.match(/^MID\s*(\d+)\s*[-/]?\s*(SID|PID)\s*(\d+)\s*[-/]?\s*(?:FMI\s*)?(\d+)$/i);
  if (fullMidMatch) {
    const [, mid, type, num, fmi] = fullMidMatch;
    return `code.ilike.%MID ${mid}%${type.toUpperCase()} ${num}%FMI ${fmi}%`;
  }

  // "SPN 100-3" or "SPN 100 FMI 3"
  const spnMatch = q.match(/^SPN\s*(\d+)\s*[-/]?\s*(?:FMI\s*)?(\d+)$/i);
  if (spnMatch) {
    const [, spn, fmi] = spnMatch;
    return `code.ilike.%SPN ${spn}%`;
  }

  // Default: search code and description with ilike
  return `code.ilike.${literalSearchPattern(q)},description.ilike.${literalSearchPattern(q)}`;
}

function applyFilters(query: any, filters: FaultCodeFilters) {
  if (filters.query) {
    const searchFilter = buildSearchFilter(filters.query);
    query = query.or(searchFilter);
  }
  if (filters.brand) {
    query = query.eq("brand", filters.brand);
  }
  if (filters.system) {
    query = query.eq("system", filters.system);
  }
  if (filters.machineType) {
    query = query.eq("machine_type", filters.machineType);
  }
  if (filters.codeType) {
    query = query.eq("code_type", filters.codeType);
  }
  return query;
}

export function useFaultCodes(filters: FaultCodeFilters = {}) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["fault-codes", filters, user?.id ?? "anon"],
    queryFn: async () => {
      let query = supabase
        .from("fault_codes")
        .select(FAULT_CODE_BASIC_COLUMNS)
        .order("code", { ascending: true });

      query = applyFilters(query, filters);

      const { data, error } = await query.limit(50);

      if (error) throw error;
      return (await attachTechnicalDetails((data ?? []) as any[])) as FaultCode[];
    },
  });
}

export function useFaultCodesCount(filters: FaultCodeFilters = {}) {
  return useQuery({
    queryKey: ["fault-codes-count", filters],
    queryFn: async () => {
      let query = supabase
        .from("fault_codes")
        .select("id", { count: "exact", head: true });

      query = applyFilters(query, filters);

      const { count, error } = await query;

      if (error) throw error;
      return count ?? 0;
    },
  });
}

export function useFaultCodeByCode(code: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["fault-code", code, user?.id ?? "anon"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fault_codes")
        .select(FAULT_CODE_BASIC_COLUMNS)
        .ilike("code", code)
        .maybeSingle();

      if (error) throw error;
      if (!data) return null;
      const [full] = await attachTechnicalDetails([data as any]);
      return full as FaultCode;
    },
    enabled: !!code,
  });
}
