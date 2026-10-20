export type PlanType = "free" | "pro" | "elite";

export const PLAN_RANK: Record<PlanType, number> = { free: 0, pro: 1, elite: 2 };

/**
 * Mirrors the server rule (private.has_active_plan) for display only.
 * The real access decision is always made by the server and the database.
 */
export function effectivePlan(
  sub: { plan: PlanType; status: string; current_period_end: string | null } | null | undefined,
  now = new Date(),
): PlanType {
  if (!sub) return "free";
  const activeStatus = sub.status === "active" || sub.status === "trialing";
  const inPeriod = !sub.current_period_end || new Date(sub.current_period_end) > now;
  return activeStatus && inPeriod ? sub.plan : "free";
}
