import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Wrench,
  ClipboardList,
  History,
  Cpu,
  Zap,
} from "lucide-react";

const quickAccess = [
  { 
    icon: AlertTriangle, 
    label: "Códigos de Falha", 
    description: "Consulte P0xxx, SPN, FMI, MID",
    count: "45.000+", 
    path: "/codigos-falha",
    color: "text-destructive"
  },
  { 
    icon: Wrench, 
    label: "Diagnóstico IA", 
    description: "Análise inteligente de sintomas",
    count: "Avançado", 
    path: "/diagnostico",
    color: "text-primary"
  },
  { 
    icon: ClipboardList, 
    label: "Manutenção", 
    description: "Planos preventivos e corretivos",
    count: "Checklists", 
    path: "/manutencao",
    color: "text-accent"
  },
  { 
    icon: History, 
    label: "Histórico", 
    description: "Relatórios e análises",
    count: "Dashboard", 
    path: "/historico",
    color: "text-electric-cyan"
  },
];

export function QuickAccessSection() {
  return (
    <section className="py-12 border-y border-border bg-card/50">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickAccess.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className="group flex items-start gap-4 p-5 rounded-xl bg-secondary/50 hover:bg-secondary border border-transparent hover:border-primary/30 transition-all duration-200"
            >
              <div className={`flex-shrink-0 w-12 h-12 rounded-lg bg-background/50 flex items-center justify-center group-hover:scale-110 transition-transform ${item.color}`}>
                <item.icon className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                  {item.label}
                </h3>
                <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
                  {item.description}
                </p>
                <span className="inline-block text-xs font-medium text-primary mt-2 px-2 py-0.5 rounded-full bg-primary/10">
                  {item.count}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
