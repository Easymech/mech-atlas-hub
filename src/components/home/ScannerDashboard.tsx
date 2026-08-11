import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useSearchHistory } from "@/hooks/useSearchHistory";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  Cpu,
  Camera,
  History as HistoryIcon,
  Wrench,
  Database,
  Activity,
  ChevronRight,
  Gauge,
  Radio,
} from "lucide-react";

interface Stats {
  total: number;
  codeTypes: number;
  systems: number;
}

interface RecentCode {
  id: string;
  code: string;
  description: string;
  brand: string | null;
  severity: string;
}

export function ScannerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { history } = useSearchHistory();
  const [stats, setStats] = useState<Stats>({ total: 0, codeTypes: 0, systems: 0 });
  const [recentCodes, setRecentCodes] = useState<RecentCode[]>([]);

  useEffect(() => {
    (async () => {
      const [{ count }, typesRes, systemsRes, latest] = await Promise.all([
        supabase.from("fault_codes").select("*", { count: "exact", head: true }),
        supabase.from("fault_codes").select("code_type").not("code_type", "is", null).limit(10000),
        supabase.from("fault_codes").select("system").limit(10000),
        supabase
          .from("fault_codes")
          .select("id, code, description, brand, severity")
          .order("created_at", { ascending: false })
          .limit(6),
      ]);

      const codeTypes = new Set((typesRes.data || []).map((r: any) => r.code_type)).size;
      const systems = new Set((systemsRes.data || []).map((r: any) => r.system)).size;
      setStats({ total: count ?? 0, codeTypes, systems });
      setRecentCodes((latest.data || []) as RecentCode[]);
    })();
  }, []);

  const modules = [
    {
      icon: AlertTriangle,
      label: "Códigos de Falha",
      desc: "OBD2 · J1939 · MID/SID/PID · FMI",
      to: "/codigos-falha",
      color: "text-destructive",
      bg: "bg-destructive/10",
    },
    {
      icon: Cpu,
      label: "Diagnóstico IA",
      desc: "Híbrido offline + premium",
      to: "/diagnostico",
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      icon: Camera,
      label: "Scanner Visual",
      desc: "OCR de painel e códigos",
      to: "/diagnostico?mode=ocr",
      color: "text-accent",
      bg: "bg-accent/10",
    },
    {
      icon: Wrench,
      label: "Manutenção Guiada",
      desc: "Checklists passo a passo",
      to: "/diagnostico",
      color: "text-warning",
      bg: "bg-warning/10",
    },
    {
      icon: HistoryIcon,
      label: "Histórico Técnico",
      desc: "Diagnósticos e buscas",
      to: "/historico",
      color: "text-electric-cyan",
      bg: "bg-electric-cyan/10",
    },
    {
      icon: Radio,
      label: "Scanner Bluetooth",
      desc: "ELM327 OBD-II (em breve)",
      to: "/planos",
      color: "text-muted-foreground",
      bg: "bg-muted/30",
      soon: true,
    },
  ];

  return (
    <section className="py-12 border-y border-border bg-gradient-to-b from-background to-card/30">
      <div className="container mx-auto px-4 space-y-8">
        {/* Live Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="p-4 border-primary/30 bg-card/80 backdrop-blur">
            <div className="flex items-center gap-3">
              <Database className="w-5 h-5 text-primary" />
              <div>
                <div className="text-2xl font-bold text-foreground tabular-nums">
                  {stats.total.toLocaleString("pt-BR")}
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">
                  Códigos SAE
                </div>
              </div>
            </div>
          </Card>
          <Card className="p-4 border-accent/30 bg-card/80 backdrop-blur">
            <div className="flex items-center gap-3">
              <Gauge className="w-5 h-5 text-accent" />
              <div>
                <div className="text-2xl font-bold text-foreground tabular-nums">
                  {stats.codeTypes}
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">
                  Padrões
                </div>
              </div>
            </div>
          </Card>
          <Card className="p-4 border-warning/30 bg-card/80 backdrop-blur">
            <div className="flex items-center gap-3">
              <Activity className="w-5 h-5 text-warning" />
              <div>
                <div className="text-2xl font-bold text-foreground tabular-nums">
                  {stats.systems}
                </div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">
                  Sistemas
                </div>
              </div>
            </div>
          </Card>
          <Card className="p-4 border-success/30 bg-card/80 backdrop-blur">
            <div className="flex items-center gap-3">
              <Cpu className="w-5 h-5 text-success" />
              <div>
                <div className="text-2xl font-bold text-foreground">ONLINE</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wide">
                  IA Híbrida
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Modules Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">
              Módulos <span className="text-gradient-industrial">Técnicos</span>
            </h2>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">
              Scanner Profissional
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {modules.map((m) => (
              <Link
                key={m.label}
                to={m.to}
                className="group flex items-center gap-4 p-4 rounded-xl bg-card border border-border hover:border-primary/50 hover:shadow-[0_0_20px_hsl(var(--primary)/0.15)] transition-all"
              >
                <div className={`w-12 h-12 rounded-lg ${m.bg} flex items-center justify-center ${m.color} group-hover:scale-110 transition-transform`}>
                  <m.icon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      {m.label}
                    </h3>
                    {m.soon && (
                      <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                        BETA
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1">{m.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
            ))}
          </div>
        </div>

        {/* Two-column: Recent Codes + User History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-5 bg-card/80 border-border">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                <h3 className="font-semibold text-foreground">Falhas Recentes no Banco</h3>
              </div>
              <Link to="/codigos-falha" className="text-xs text-primary hover:underline">
                Ver todos
              </Link>
            </div>
            <div className="space-y-2">
              {recentCodes.length === 0 ? (
                <div className="text-sm text-muted-foreground py-4 text-center">
                  Carregando códigos...
                </div>
              ) : (
                recentCodes.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => navigate(`/codigos-falha?q=${encodeURIComponent(c.code)}`)}
                    className="w-full flex items-center gap-3 p-2.5 rounded-lg bg-secondary/40 hover:bg-secondary border border-transparent hover:border-primary/30 transition-all text-left"
                  >
                    <code className="text-xs font-mono font-bold text-primary px-2 py-1 rounded bg-primary/10 shrink-0">
                      {c.code}
                    </code>
                    <span className="text-xs text-foreground/80 line-clamp-1 flex-1">
                      {c.description}
                    </span>
                    {c.brand && (
                      <Badge variant="outline" className="text-[10px] shrink-0">
                        {c.brand}
                      </Badge>
                    )}
                  </button>
                ))
              )}
            </div>
          </Card>

          <Card className="p-5 bg-card/80 border-border">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <HistoryIcon className="w-4 h-4 text-electric-cyan" />
                <h3 className="font-semibold text-foreground">Suas Últimas Buscas</h3>
              </div>
              <Link to="/historico" className="text-xs text-primary hover:underline">
                Histórico completo
              </Link>
            </div>
            <div className="space-y-2">
              {!user ? (
                <div className="text-sm text-muted-foreground py-4 text-center">
                  <Link to="/login" className="text-primary hover:underline">
                    Entre
                  </Link>{" "}
                  para ver seu histórico técnico.
                </div>
              ) : history.length === 0 ? (
                <div className="text-sm text-muted-foreground py-4 text-center">
                  Nenhuma busca registrada ainda.
                </div>
              ) : (
                history.slice(0, 6).map((h) => (
                  <button
                    key={h.id}
                    onClick={() => navigate(`/codigos-falha?q=${encodeURIComponent(h.search_term)}`)}
                    className="w-full flex items-center gap-3 p-2.5 rounded-lg bg-secondary/40 hover:bg-secondary border border-transparent hover:border-primary/30 transition-all text-left"
                  >
                    <HistoryIcon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <span className="text-sm text-foreground/90 line-clamp-1 flex-1">
                      {h.search_term}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  </button>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
