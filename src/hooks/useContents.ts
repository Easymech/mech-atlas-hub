import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ContentFilters {
  query?: string;
  brand?: string;
  model?: string;
  year?: string;
  machineType?: string;
  system?: string;
  type?: string;
}

export interface Content {
  id: string;
  title: string;
  description: string | null;
  type: "diagram" | "manual" | "catalog";
  brand: string | null;
  model: string | null;
  year: number | null;
  machine_type: string | null;
  system: string | null;
  file_url: string | null;
  image_url: string | null;
  views: number;
  created_at: string;
}

export function useContents(filters: ContentFilters = {}) {
  return useQuery({
    queryKey: ["contents", filters],
    queryFn: async () => {
      let query = supabase
        .from("contents")
        .select("*")
        .order("views", { ascending: false });

      if (filters.query) {
        query = query.or(`title.ilike.%${filters.query}%,description.ilike.%${filters.query}%`);
      }

      if (filters.brand) {
        query = query.eq("brand", filters.brand);
      }

      if (filters.model) {
        query = query.ilike("model", `%${filters.model}%`);
      }

      if (filters.year) {
        query = query.eq("year", parseInt(filters.year));
      }

      if (filters.machineType) {
        query = query.eq("machine_type", filters.machineType);
      }

      if (filters.system) {
        query = query.eq("system", filters.system);
      }

      if (filters.type) {
        query = query.eq("type", filters.type);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as Content[];
    },
  });
}
