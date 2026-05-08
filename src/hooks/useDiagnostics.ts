import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface DiagnosticRecord {
  id: string;
  user_id: string;
  brand: string | null;
  model: string | null;
  year: string | null;
  fault_code: string | null;
  symptoms: string | null;
  detected_codes: string[] | null;
  mode: string;
  title: string;
  content: string;
  severity: string | null;
  created_at: string;
  updated_at: string;
}

export interface NewDiagnostic {
  brand?: string | null;
  model?: string | null;
  year?: string | null;
  fault_code?: string | null;
  symptoms?: string | null;
  detected_codes?: string[] | null;
  mode: string;
  title: string;
  content: string;
  severity?: string | null;
}

export function useDiagnostics(limit = 50) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["diagnostics", user?.id, limit],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("diagnostics")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data || []) as DiagnosticRecord[];
    },
    enabled: !!user,
  });
}

export function useSaveDiagnostic() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (input: NewDiagnostic) => {
      if (!user) throw new Error("Usuário não autenticado");
      const { data, error } = await supabase
        .from("diagnostics")
        .insert([{ ...input, user_id: user.id }])
        .select()
        .single();
      if (error) throw error;
      return data as DiagnosticRecord;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["diagnostics"] });
    },
  });
}

export function useDeleteDiagnostic() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error("Usuário não autenticado");
      const { error } = await supabase
        .from("diagnostics")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["diagnostics"] });
    },
  });
}
