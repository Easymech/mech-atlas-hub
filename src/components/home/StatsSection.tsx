import { AlertTriangle, Wrench, ClipboardCheck, Users } from "lucide-react";

const stats = [
  {
    icon: AlertTriangle,
    value: "45.000+",
    label: "Códigos de Erro",
    description: "Todas as marcas e sistemas",
  },
  {
    icon: Wrench,
    value: "IA",
    label: "Diagnóstico Inteligente",
    description: "Análise por sintomas",
  },
  {
    icon: ClipboardCheck,
    value: "100+",
    label: "Planos de Manutenção",
    description: "Preventiva e corretiva",
  },
  {
    icon: Users,
    value: "24/7",
    label: "Acesso Ilimitado",
    description: "Consulte a qualquer hora",
  },
];

export function StatsSection() {
  return (
    <section className="py-16 px-4 bg-gradient-steel">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
            Plataforma Completa de <span className="text-gradient-industrial">Diagnóstico</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Tudo que você precisa para diagnosticar falhas e manter suas máquinas em perfeito funcionamento.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="text-center p-6 rounded-xl bg-card/50 border border-border hover:border-primary/30 transition-colors"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 mb-4">
                <stat.icon className="w-6 h-6 text-primary" />
              </div>
              <div className="text-3xl font-bold text-foreground mb-1">{stat.value}</div>
              <div className="font-medium text-foreground text-sm">{stat.label}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
