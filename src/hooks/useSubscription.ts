import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { PLAN_RANK, effectivePlan } from "@/lib/planAccess";
import type { PlanType } from "@/lib/planAccess";

export type { PlanType } from "@/lib/planAccess";

export interface UserSubscription {
  id: string;
  user_id: string;
  plan: PlanType;
  status: string;
  started_at: string;
  expires_at: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  payment_reference: string | null;
}

export function useSubscription() {
  const { user } = useAuth();

  const { data: subscription, isLoading, refetch } = useQuery({
    queryKey: ["subscription", user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("user_subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;
      return data as unknown as UserSubscription | null;
    },
    enabled: !!user,
  });

  const currentPlan: PlanType = effectivePlan(subscription);

  const hasAccess = (requiredPlan: PlanType): boolean =>
    PLAN_RANK[currentPlan] >= PLAN_RANK[requiredPlan];

  return {
    subscription,
    currentPlan,
    isLoading,
    refetch,
    hasAccess,
    isPro: currentPlan === "pro" || currentPlan === "elite",
    isElite: currentPlan === "elite",
    isFree: currentPlan === "free",
  };
}
