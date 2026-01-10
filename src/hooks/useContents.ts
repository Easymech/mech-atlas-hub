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

export interface PaginatedContents {
  data: Content[];
  totalCount: number;
  totalPages: number;
}

export type SortOption = "views" | "date" | "title";

export const ITEMS_PER_PAGE = 12;

export function useContents(
  filters: ContentFilters = {},
  page: number = 1,
  sortBy: SortOption = "views"
) {
  return useQuery({
    queryKey: ["contents", filters, page, sortBy],
    queryFn: async () => {
      const from = (page - 1) * ITEMS_PER_PAGE;
      const to = from + ITEMS_PER_PAGE - 1;

      let query = supabase
        .from("contents")
        .select("*", { count: "exact" });

      // Apply sorting
      switch (sortBy) {
        case "date":
          query = query.order("created_at", { ascending: false });
          break;
        case "title":
          query = query.order("title", { ascending: true });
          break;
        case "views":
        default:
          query = query.order("views", { ascending: false });
          break;
      }

      query = query.range(from, to);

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

      const { data, error, count } = await query;

      if (error) throw error;
      
      const totalCount = count || 0;
      const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

      return {
        data: data as Content[],
        totalCount,
        totalPages,
      } as PaginatedContents;
    },
  });
}

// Hook to get counts for type tabs (without pagination)
export function useContentCounts(filters: ContentFilters = {}) {
  return useQuery({
    queryKey: ["content-counts", filters],
    queryFn: async () => {
      let query = supabase
        .from("contents")
        .select("type");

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

      const { data, error } = await query;

      if (error) throw error;

      const counts = {
        all: data?.length || 0,
        diagram: data?.filter(c => c.type === "diagram").length || 0,
        manual: data?.filter(c => c.type === "manual").length || 0,
        catalog: data?.filter(c => c.type === "catalog").length || 0,
      };

      return counts;
    },
  });
}
