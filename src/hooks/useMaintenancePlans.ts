import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface MaintenancePlan {
  id: string;
  brand: string;
  model: string;
  machine_type: string | null;
  name: string;
  interval_hours: number | null;
  interval_km: number | null;
  interval_months: number | null;
}

export interface MaintenanceItem {
  id: string;
  plan_id: string;
  category: string;
  item_name: string;
  description: string | null;
  part_number: string | null;
  quantity: string | null;
  specifications: string | null;
  torque_value: string | null;
  notes: string | null;
  order_index: number;
}

export interface UserChecklist {
  id: string;
  user_id: string;
  plan_id: string;
  machine_identifier: string | null;
  current_hours: number | null;
  current_km: number | null;
  notes: string | null;
  created_at: string;
  plan?: MaintenancePlan;
}

interface MaintenancePlanFilters {
  brand?: string;
  model?: string;
  machineType?: string;
}

export function useMaintenancePlans(filters: MaintenancePlanFilters = {}) {
  return useQuery({
    queryKey: ["maintenance-plans", filters],
    queryFn: async () => {
      let query = supabase
        .from("maintenance_plans")
        .select("*")
        .order("brand", { ascending: true });

      if (filters.brand) {
        query = query.ilike("brand", `%${filters.brand}%`);
      }

      if (filters.model) {
        query = query.ilike("model", `%${filters.model}%`);
      }

      if (filters.machineType) {
        query = query.eq("machine_type", filters.machineType);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as MaintenancePlan[];
    },
  });
}

export function useMaintenancePlan(planId: string) {
  return useQuery({
    queryKey: ["maintenance-plan", planId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("maintenance_plans")
        .select("*")
        .eq("id", planId)
        .single();

      if (error) throw error;
      return data as MaintenancePlan;
    },
    enabled: !!planId,
  });
}

export function useMaintenanceItems(planId: string) {
  return useQuery({
    queryKey: ["maintenance-items", planId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("maintenance_items")
        .select("*")
        .eq("plan_id", planId)
        .order("order_index", { ascending: true });

      if (error) throw error;
      return data as MaintenanceItem[];
    },
    enabled: !!planId,
  });
}

export function useUserChecklists() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["user-checklists", user?.id],
    queryFn: async () => {
      if (!user) return [];

      const { data, error } = await supabase
        .from("user_maintenance_checklists")
        .select(`
          *,
          plan:maintenance_plans(*)
        `)
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      return data as UserChecklist[];
    },
    enabled: !!user,
  });
}

export function useCompletedItems(checklistId: string) {
  return useQuery({
    queryKey: ["completed-items", checklistId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("checklist_completed_items")
        .select("item_id")
        .eq("checklist_id", checklistId);

      if (error) throw error;
      return data.map((item) => item.item_id);
    },
    enabled: !!checklistId,
  });
}

export function useToggleChecklistItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      checklistId,
      itemId,
      isCompleted,
    }: {
      checklistId: string;
      itemId: string;
      isCompleted: boolean;
    }) => {
      if (isCompleted) {
        // Remove completed item
        const { error } = await supabase
          .from("checklist_completed_items")
          .delete()
          .eq("checklist_id", checklistId)
          .eq("item_id", itemId);

        if (error) throw error;
      } else {
        // Add completed item
        const { error } = await supabase
          .from("checklist_completed_items")
          .insert({ checklist_id: checklistId, item_id: itemId });

        if (error) throw error;
      }
    },
    onSuccess: (_, { checklistId }) => {
      queryClient.invalidateQueries({ queryKey: ["completed-items", checklistId] });
    },
  });
}

export function useCreateChecklist() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      planId,
      machineIdentifier,
      currentHours,
      currentKm,
    }: {
      planId: string;
      machineIdentifier?: string;
      currentHours?: number;
      currentKm?: number;
    }) => {
      if (!user) throw new Error("Usuário não autenticado");

      const { data, error } = await supabase
        .from("user_maintenance_checklists")
        .insert({
          user_id: user.id,
          plan_id: planId,
          machine_identifier: machineIdentifier || null,
          current_hours: currentHours || null,
          current_km: currentKm || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-checklists"] });
    },
  });
}
