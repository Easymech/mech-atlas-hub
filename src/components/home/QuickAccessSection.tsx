import { Link } from "react-router-dom";
import {
  FileText,
  Package,
  BookOpen,
  AlertTriangle,
  Ruler,
  ClipboardList,
  Wrench,
  Search,
} from "lucide-react";

const quickAccess = [
  { icon: FileText, label: "Diagramas Elétricos", count: "12.500+", path: "/diagramas" },
  { icon: Package, label: "Catálogos de Peças", count: "8.200+", path: "/catalogos" },
  { icon: BookOpen, label: "Manuais Técnicos", count: "5.800+", path: "/manuais" },
  { icon: AlertTriangle, label: "Códigos de Erro", count: "45.000+", path: "/codigos-falha" },
  { icon: Wrench, label: "Manutenção", count: "Planos", path: "/manutencao" },
  { icon: Search, label: "Diagnóstico IA", count: "Assistente", path: "/diagnostico" },
];

export function QuickAccessSection() {
  return (
    <section className="py-12 border-y border-border bg-card/50">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {quickAccess.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className="flex flex-col items-center p-4 rounded-lg bg-secondary/50 hover:bg-secondary border border-transparent hover:border-primary/30 transition-all duration-200 group"
            >
              <item.icon className="w-6 h-6 text-primary mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-medium text-foreground text-center">{item.label}</span>
              <span className="text-xs text-muted-foreground mt-1">{item.count}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
