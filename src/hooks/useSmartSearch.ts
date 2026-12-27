import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useDebounce } from "./useDebounce";
import { literalSearchPattern } from "@/lib/securityInputs";

export interface SearchSuggestion {
  id: string;
  code: string;
  description: string;
  brand: string | null;
  system: string;
  severity: string;
}

export function useSmartSearch(query: string) {
  const debouncedQuery = useDebounce(query, 250);

  return useQuery({
    queryKey: ["smart-search", debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery || debouncedQuery.length < 2) return [];

      const { data, error } = await supabase
        .from("fault_codes")
        .select("id, code, description, brand, system, severity")
        .or(
          `code.ilike.${literalSearchPattern(debouncedQuery)},description.ilike.${literalSearchPattern(debouncedQuery)},brand.ilike.${literalSearchPattern(debouncedQuery)},system.ilike.${literalSearchPattern(debouncedQuery)}`
        )
        .order("code", { ascending: true })
        .limit(8);

      if (error) throw error;
      return data as SearchSuggestion[];
    },
    enabled: debouncedQuery.length >= 2,
  });
}

export function useRelatedCodes(code: string, system: string, brand: string | null, currentId: string) {
  return useQuery({
    queryKey: ["related-codes", code, system, brand],
    queryFn: async () => {
      // Find codes in the same system from different brands
      const baseCode = code.replace(/[-_]\d+$/, "").replace(/\d{2,}$/, "");

      const { data, error } = await supabase
        .from("fault_codes")
        .select("id, code, description, brand, system, severity, model, machine_type")
        .neq("id", currentId)
        .eq("system", system)
        .order("code", { ascending: true })
        .limit(30);

      if (error) throw error;

      // Score and rank by relevance
      const scored = (data || []).map((item) => {
        let score = 0;
        // Same system base
        if (item.code.startsWith(baseCode)) score += 10;
        // Similar code pattern
        if (item.code.substring(0, 3) === code.substring(0, 3)) score += 5;
        // Different brand = cross-brand diagnostic
        if (brand && item.brand && item.brand !== brand) score += 3;
        // Same brand
        if (brand && item.brand === brand) score += 2;
        return { ...item, relevanceScore: score };
      });

      scored.sort((a, b) => b.relevanceScore - a.relevanceScore);

      const crossBrand = scored.filter((s) => brand && s.brand !== brand).slice(0, 4);
      const sameBrand = scored.filter((s) => brand && s.brand === brand).slice(0, 3);
      const similar = scored.filter((s) => s.code.substring(0, 3) === code.substring(0, 3) && s.id !== currentId).slice(0, 3);

      return { crossBrand, sameBrand, similar };
    },
    enabled: !!code && !!system,
  });
}
