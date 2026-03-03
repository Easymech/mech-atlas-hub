import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSubscription, PlanType } from "@/hooks/useSubscription";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import {
  Check,
  X,
  Zap,
  Crown,
  Shield,
  Cpu,
  AlertTriangle,
  Wrench,
  ClipboardList,
  Sparkles,
  ArrowRight,
} from "lucide-react";

interface PlanFeature {
  text: string;
  free: boolean;
  pro: boolean;
  elite: boolean;
}

const features: PlanFeature[] = [
  { text: "Consulta básica de códigos de erro", free: true, pro: true, elite: true },
  { text: "Demonstração limitada da IA", free: true, pro: true, elite: true },
  { text: "Manutenção básica", free: true, pro: true, elite: true },
  { text: "IA Diagnóstica avançada ilimitada", free: false, pro: true, elite: true },
  { text: "Análise de falhas elétricas, mecânicas e eletrônicas", free: false, pro: true, elite: true },
  { text: "Sugestão de testes práticos (multímetro, scanner)", free: false, pro: true, elite: true },
  { text: "Modo especialista para oficinas", free: false, pro: true, elite: true },
  { text: "Suporte técnico com IA 24h", free: false, pro: true, elite: true },
  { text: "Biblioteca completa de códigos de erro", free: false, pro: false, elite: true },
  { text: "Procedimentos completos de reparo", free: false, pro: false, elite: true },
  { text: "Planos de manutenção preventiva e corretiva", free: false, pro: false, elite: true },
  { text: "Checklists profissionais para oficinas", free: false, pro: false, elite: true },
  { text: "Histórico completo de manutenção", free: false, pro: false, elite: true },
  { text: "Biblioteca técnica por marca", free: false, pro: false, elite: true },
];

// TODO: Replace these with your actual payment links
const PAYMENT_LINKS: Record<PlanType, string> = {
  free: "",
  pro: "https://link.mercadopago.com.br/mectechpro",
  elite: "https://link.mercadopago.com.br/mectechpro",
};

const plans = [
  {
    id: "free" as PlanType,
    name: "Free",
    price: "Grátis",
    period: "",
    icon: Shield,
    gradient: "from-muted to-secondary",
    borderClass: "border-border",
    description: "Para experimentar a plataforma",
    cta: "Plano Atual",
  },
  {
    id: "pro" as PlanType,
    name: "PRO",
    price: "R$ 49,90",
    period: "/mês",
    icon: Zap,
    gradient: "from-primary to-accent",
    borderClass: "border-primary/50",
    description: "Diagnóstico com IA avançada",
    cta: "Assinar PRO",
    popular: true,
  },
  {
    id: "elite" as PlanType,
    name: "ELITE",
    price: "R$ 89,90",
    period: "/mês",
    icon: Crown,
    gradient: "from-accent to-destructive",
    borderClass: "border-accent/50",
    description: "Acesso total à plataforma",
    cta: "Assinar ELITE",
  },
];

export default function Planos() {
  const { currentPlan } = useSubscription();
  const { user } = useAuth();

  const handleSelectPlan = (planId: PlanType) => {
    if (planId === "free") return;
    const link = PAYMENT_LINKS[planId];
    if (link && link !== "") {
      window.open(link, "_blank");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="py-16 px-4 bg-gradient-steel text-center">
          <div className="container mx-auto">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/30 px-4 py-1 text-sm">
              <Sparkles className="w-4 h-4 mr-1" /> Planos & Preços
            </Badge>
            <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
              Escolha seu plano <span className="text-gradient-industrial">profissional</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Desbloqueie todo o potencial do MECTECHPRO para seu diagnóstico e manutenção.
            </p>
          </div>
        </section>

        {/* Plans Cards */}
        <section className="py-12 px-4 -mt-8">
          <div className="container mx-auto max-w-5xl">
            <div className="grid md:grid-cols-3 gap-6">
              {plans.map((plan) => {
                const isCurrentPlan = currentPlan === plan.id;
                const Icon = plan.icon;
                return (
                  <div
                    key={plan.id}
                    className={`relative rounded-2xl border-2 ${plan.borderClass} bg-card p-6 flex flex-col transition-all duration-300 hover:shadow-xl ${
                      plan.popular ? "md:-mt-4 md:mb-0 ring-2 ring-primary/30" : ""
                    }`}
                  >
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                        <Badge className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold px-4">
                          Mais Popular
                        </Badge>
                      </div>
                    )}
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${plan.gradient} mb-4`}>
                      <Icon className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <h3 className="text-2xl font-bold text-foreground">{plan.name}</h3>
                    <p className="text-muted-foreground text-sm mb-4">{plan.description}</p>
                    <div className="mb-6">
                      <span className="text-3xl font-extrabold text-foreground">{plan.price}</span>
                      <span className="text-muted-foreground">{plan.period}</span>
                    </div>

                    {/* Feature list */}
                    <ul className="space-y-2 mb-8 flex-1">
                      {features.map((f, i) => {
                        const included = f[plan.id as keyof Pick<PlanFeature, "free" | "pro" | "elite">];
                        return (
                          <li key={i} className={`flex items-start gap-2 text-sm ${included ? "text-foreground" : "text-muted-foreground/40"}`}>
                            {included ? (
                              <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                            ) : (
                              <X className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            )}
                            {f.text}
                          </li>
                        );
                      })}
                    </ul>

                    {isCurrentPlan ? (
                      <Button disabled className="w-full" variant="steel">
                        Plano Atual
                      </Button>
                    ) : plan.id === "free" ? (
                      !user ? (
                        <Link to="/cadastro">
                          <Button variant="steel" className="w-full">
                            Criar Conta Grátis
                          </Button>
                        </Link>
                      ) : null
                    ) : (
                      <Button
                        onClick={() => handleSelectPlan(plan.id)}
                        className={`w-full font-bold bg-gradient-to-r ${plan.gradient} text-primary-foreground`}
                      >
                        {plan.cta}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Feature Comparison Table */}
        <section className="py-12 px-4 border-t border-border">
          <div className="container mx-auto max-w-4xl">
            <h2 className="text-2xl font-bold text-foreground text-center mb-8">
              Comparação detalhada
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-muted-foreground font-medium">Recurso</th>
                    <th className="text-center py-3 px-4 text-muted-foreground font-medium">Free</th>
                    <th className="text-center py-3 px-4 text-primary font-bold">PRO</th>
                    <th className="text-center py-3 px-4 text-accent font-bold">ELITE</th>
                  </tr>
                </thead>
                <tbody>
                  {features.map((f, i) => (
                    <tr key={i} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="py-3 px-4 text-foreground">{f.text}</td>
                      <td className="text-center py-3 px-4">
                        {f.free ? <Check className="w-4 h-4 text-primary mx-auto" /> : <X className="w-4 h-4 text-muted-foreground/30 mx-auto" />}
                      </td>
                      <td className="text-center py-3 px-4">
                        {f.pro ? <Check className="w-4 h-4 text-primary mx-auto" /> : <X className="w-4 h-4 text-muted-foreground/30 mx-auto" />}
                      </td>
                      <td className="text-center py-3 px-4">
                        {f.elite ? <Check className="w-4 h-4 text-primary mx-auto" /> : <X className="w-4 h-4 text-muted-foreground/30 mx-auto" />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
