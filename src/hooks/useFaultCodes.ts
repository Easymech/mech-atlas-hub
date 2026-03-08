import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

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
}

interface FaultCodeFilters {
  query?: string;
  brand?: string;
  system?: string;
  machineType?: string;
  codeType?: string;
}

function applyFilters(query: any, filters: FaultCodeFilters) {
  if (filters.query) {
    query = query.or(`code.ilike.%${filters.query}%,description.ilike.%${filters.query}%`);
  }
  if (filters.brand) {
    query = query.ilike("brand", `%${filters.brand}%`);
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
  return useQuery({
    queryKey: ["fault-codes", filters],
    queryFn: async () => {
      let query = supabase
        .from("fault_codes")
        .select("*")
        .order("code", { ascending: true });

      query = applyFilters(query, filters);

      const { data, error } = await query.limit(50);

      if (error) throw error;
      return data as FaultCode[];
    },
  });
}

export function useFaultCodesCount(filters: FaultCodeFilters = {}) {
  return useQuery({
    queryKey: ["fault-codes-count", filters],
    queryFn: async () => {
      let query = supabase
        .from("fault_codes")
        .select("*", { count: "exact", head: true });

      query = applyFilters(query, filters);

      const { count, error } = await query;

      if (error) throw error;
      return count ?? 0;
    },
  });
}

export function useFaultCodeByCode(code: string) {
  return useQuery({
    queryKey: ["fault-code", code],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fault_codes")
        .select("*")
        .ilike("code", code)
        .maybeSingle();

      if (error) throw error;
      return data as FaultCode | null;
    },
    enabled: !!code,
  });
}
