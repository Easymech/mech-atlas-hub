import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import type { Json } from "@/integrations/supabase/types";

interface SearchFilters {
  brand?: string;
  model?: string;
  year?: string;
  machineType?: string;
  system?: string;
}

export interface SearchHistoryItem {
  id: string;
  search_term: string;
  filters: SearchFilters | null;
  created_at: string;
}

export function useSearchHistory() {
  const { user } = useAuth();
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchHistory = async () => {
    if (!user) return;

    setIsLoading(true);
    const { data, error } = await supabase
      .from("search_history")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      console.error("Error fetching search history:", error);
    } else if (data) {
      const mappedData: SearchHistoryItem[] = data.map((item) => ({
        id: item.id,
        search_term: item.search_term,
        filters: item.filters as SearchFilters | null,
        created_at: item.created_at,
      }));
      setHistory(mappedData);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchHistory();
  }, [user]);

  const addToHistory = async (
    searchTerm: string,
    filters?: SearchFilters
  ) => {
    if (!user || !searchTerm.trim()) return;

    const filtersJson: Json | null = filters ? (filters as unknown as Json) : null;
    
    const { error } = await supabase.from("search_history").insert([{
      user_id: user.id,
      search_term: searchTerm.trim(),
      filters: filtersJson,
    }]);

    if (error) {
      console.error("Error adding to search history:", error);
    } else {
      await fetchHistory();
    }
  };

  const clearHistory = async () => {
    if (!user) return;

    const { error } = await supabase
      .from("search_history")
      .delete()
      .eq("user_id", user.id);

    if (error) {
      console.error("Error clearing search history:", error);
    } else {
      setHistory([]);
    }
  };

  const deleteHistoryItem = async (id: string) => {
    if (!user) return;

    const { error } = await supabase
      .from("search_history")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error deleting history item:", error);
    } else {
      await fetchHistory();
    }
  };

  return {
    history,
    isLoading,
    addToHistory,
    clearHistory,
    deleteHistoryItem,
    refetch: fetchHistory,
  };
}
