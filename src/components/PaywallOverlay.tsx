import { Link } from "react-router-dom";
import { Lock, Zap, Crown, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import type { PlanType } from "@/hooks/useSubscription";

interface PaywallOverlayProps {
  requiredPlan: PlanType;
  featureName?: string;
  children: React.ReactNode;
  hasAccess: boolean;
}

const planInfo: Record<PlanType, { label: string; icon: React.ReactNode; color: string; message: string }> = {
  free: { label: "Free", icon: null, color: "", message: "" },
  pro: {
    label: "PRO",
    icon: <Zap className="w-5 h-5" />,
    color: "from-primary to-accent",
    message: "Assine o Plano PRO para liberar Diagnóstico Inteligente com IA.",
  },
  elite: {
    label: "ELITE",
    icon: <Crown className="w-5 h-5" />,
    color: "from-accent to-destructive",
    message: "Assine o Plano ELITE para desbloquear Códigos de Erro e Manutenção Profissional.",
  },
};

export function PaywallOverlay({ requiredPlan, featureName, children, hasAccess }: PaywallOverlayProps) {
  const { user } = useAuth();

  if (hasAccess) return <>{children}</>;

  const plan = planInfo[requiredPlan];

  return (
    <div className="relative">
      <div className="pointer-events-none select-none opacity-20 blur-[2px]">
        {children}
      </div>
      <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-sm z-10">
        <div className="text-center max-w-md px-6 py-10 rounded-2xl border border-border bg-card shadow-2xl">
          <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br ${plan.color} mb-4`}>
            <Lock className="w-8 h-8 text-primary-foreground" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">
            {featureName ? `${featureName} — ` : ""}Recurso {plan.label}
          </h3>
          <p className="text-muted-foreground mb-6">{plan.message}</p>
          {user ? (
            <Link to="/planos">
              <Button className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold px-8 py-3 text-base">
                {plan.icon}
                <span className="ml-2">Fazer Upgrade</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          ) : (
            <div className="flex flex-col gap-3">
              <Link to="/cadastro">
                <Button className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold">
                  Criar Conta Grátis
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="steel" className="w-full">
                  Já tenho conta
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function PlanBadge({ plan }: { plan: PlanType }) {
  if (plan === "free") return null;
  const info = planInfo[plan];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-gradient-to-r ${info.color} text-primary-foreground`}>
      {info.icon}
      {info.label}
    </span>
  );
}

export function LockIcon({ requiredPlan, hasAccess }: { requiredPlan: PlanType; hasAccess: boolean }) {
  if (hasAccess) return null;
  return (
    <span className="inline-flex items-center gap-1 text-muted-foreground">
      <Lock className="w-3.5 h-3.5" />
    </span>
  );
}
