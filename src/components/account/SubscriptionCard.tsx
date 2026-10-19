import { Link } from "react-router-dom";
import { CreditCard, Loader2, ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSubscription } from "@/hooks/useSubscription";

const STATUS_LABEL: Record<string, string> = {
  active: "Ativa",
  trialing: "Em teste",
  past_due: "Pagamento pendente",
  unpaid: "Não paga",
  canceled: "Cancelada",
  incomplete: "Aguardando pagamento",
  incomplete_expired: "Expirada",
};

const PLAN_LABEL: Record<string, string> = { free: "Free", pro: "PRO", elite: "ELITE" };

function fmt(date: string | null | undefined) {
  if (!date) return null;
  return new Date(date).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

export function SubscriptionCard() {
  const { subscription, currentPlan, isLoading } = useSubscription();

  const periodEnd = fmt(subscription?.current_period_end);
  const status = subscription?.status ?? "active";
  const paidPlan = subscription && subscription.plan !== "free";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-primary" />
          Minha assinatura
        </CardTitle>
        <CardDescription>Plano, status e próxima cobrança</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-2xl font-bold text-foreground">{PLAN_LABEL[currentPlan]}</span>
              {paidPlan && (
                <Badge variant={status === "active" || status === "trialing" ? "success" : "destructive"}>
                  {STATUS_LABEL[status] ?? status}
                </Badge>
              )}
            </div>

            {paidPlan && periodEnd && (
              <p className="text-sm text-muted-foreground">
                {subscription?.cancel_at_period_end || status === "canceled"
                  ? `Acesso até ${periodEnd}. A assinatura não será renovada.`
                  : `Próxima renovação em ${periodEnd}.`}
              </p>
            )}

            {paidPlan && currentPlan === "free" && (
              <p className="text-sm text-destructive">
                Seu acesso premium está suspenso. Regularize o pagamento ou assine novamente.
              </p>
            )}

            {currentPlan === "free" && (
              <Link to="/planos">
                <Button variant="industrial">
                  Ver planos <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
