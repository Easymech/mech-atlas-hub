import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Content } from "./useContents";

interface UseRelatedContentsParams {
  contentId: string;
  brand?: string | null;
  machineType?: string | null;
  limit?: number;
}

export function useRelatedContents({
  contentId,
  brand,
  machineType,
  limit = 4,
}: UseRelatedContentsParams) {
  return useQuery({
    queryKey: ["related-contents", contentId, brand, machineType],
    queryFn: async () => {
      if (!brand && !machineType) return [];

      let query = supabase
        .from("contents")
        .select("*")
        .neq("id", contentId)
        .order("views", { ascending: false })
        .limit(limit);

      // Filter by brand OR machine_type
      if (brand && machineType) {
        query = query.or(`brand.eq.${brand},machine_type.eq.${machineType}`);
      } else if (brand) {
        query = query.eq("brand", brand);
      } else if (machineType) {
        query = query.eq("machine_type", machineType);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as Content[];
    },
    enabled: !!contentId && (!!brand || !!machineType),
  });
}
