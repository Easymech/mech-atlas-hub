import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type PlanType = "free" | "pro" | "elite";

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

const PLAN_RANK: Record<PlanType, number> = { free: 0, pro: 1, elite: 2 };

/**
 * Mirrors the server rule (private.has_active_plan) for display only.
 * The real access decision is always made by the server and the database.
 */
export function effectivePlan(sub: Pick<UserSubscription, "plan" | "status" | "current_period_end"> | null | undefined, now = new Date()): PlanType {
  if (!sub) return "free";
  const activeStatus = sub.status === "active" || sub.status === "trialing";
  const inPeriod = !sub.current_period_end || new Date(sub.current_period_end) > now;
  return activeStatus && inPeriod ? sub.plan : "free";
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
