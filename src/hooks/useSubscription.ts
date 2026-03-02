import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type PlanType = "free" | "pro" | "elite";

export interface UserSubscription {
  id: string;
  user_id: string;
  plan: PlanType;
  started_at: string;
  expires_at: string | null;
  payment_reference: string | null;
}

export function useSubscription() {
  const { user } = useAuth();

  const { data: subscription, isLoading } = useQuery({
    queryKey: ["subscription", user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("user_subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;
      return data as UserSubscription | null;
    },
    enabled: !!user,
  });

  const currentPlan: PlanType = subscription?.plan ?? "free";

  const hasAccess = (requiredPlan: PlanType): boolean => {
    const planHierarchy: Record<PlanType, number> = { free: 0, pro: 1, elite: 2 };
    return planHierarchy[currentPlan] >= planHierarchy[requiredPlan];
  };

  return {
    subscription,
    currentPlan,
    isLoading,
    hasAccess,
    isPro: currentPlan === "pro" || currentPlan === "elite",
    isElite: currentPlan === "elite",
    isFree: currentPlan === "free",
  };
}
