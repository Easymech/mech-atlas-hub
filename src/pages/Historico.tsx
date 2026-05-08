import { useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useDiagnostics, useDeleteDiagnostic, DiagnosticRecord } from "@/hooks/useDiagnostics";
import { Link } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { jsPDF } from "jspdf";
import { toast } from "sonner";
import {
  History as HistoryIcon,
  AlertTriangle,
  Wrench,
  TrendingUp,
  User,
  Search,
  Trash2,
  Download,
  ChevronDown,
  ChevronRight,
  Cpu,
} from "lucide-react";

function exportDiagnosticPDF(d: DiagnosticRecord) {
  const pdf = new jsPDF();
  const margin = 18;
  const pageWidth = pdf.internal.pageSize.getWidth();
  const maxWidth = pageWidth - margin * 2;
  let y = 20;
  pdf.setFontSize(16);
  pdf.setFont("helvetica", "bold");
  pdf.text("MecTech AI Ultra Diagnostic System", margin, y);
  y += 8;
  pdf.setFontSize(10);
  pdf.setFont("helvetica", "normal");
  pdf.setTextColor(100);
  pdf.text(`Gerado em: ${new Date(d.created_at).toLocaleString("pt-BR")}`, margin, y);
  y += 6;
  const meta = [
    d.fault_code && `Código: ${d.fault_code}`,
    d.brand && `Marca: ${d.brand}`,
    d.model && `Modelo: ${d.model}`,
    d.year && `Ano: ${d.year}`,
    `Modo: ${d.mode}`,
  ].filter(Boolean).join(" · ");
  if (meta) { pdf.text(meta, margin, y); y += 6; }
  pdf.setTextColor(0);
  pdf.setDrawColor(200);
  pdf.line(margin, y, pageWidth - margin, y);
  y += 8;
  pdf.setFontSize(10);
  const lines = pdf.splitTextToSize(d.content, maxWidth);
  lines.forEach((line: string) => {
    if (y > 280) { pdf.addPage(); y = 20; }
    pdf.text(line, margin, y);
    y += 5;
  });
  pdf.save(`diagnostico-${(d.fault_code || "geral").replace(/\s+/g, "_")}-${Date.now()}.pdf`);
}

export default function Historico() {
  const { user } = useAuth();
  const { data: diagnostics = [], isLoading } = useDiagnostics(100);
  const deleteDiagnostic = useDeleteDiagnostic();
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return diagnostics;
    const q = search.toLowerCase();
    return diagnostics.filter(d =>
      d.title?.toLowerCase().includes(q) ||
      d.fault_code?.toLowerCase().includes(q) ||
      d.brand?.toLowerCase().includes(q) ||
      d.model?.toLowerCase().includes(q) ||
      d.symptoms?.toLowerCase().includes(q) ||
      d.content?.toLowerCase().includes(q)
    );
  }, [diagnostics, search]);

  const stats = useMemo(() => {
    const thisMonth = new Date();
    thisMonth.setDate(1); thisMonth.setHours(0, 0, 0, 0);
    const monthly = diagnostics.filter(d => new Date(d.created_at) >= thisMonth);
    const codeCount = new Set(diagnostics.flatMap(d => d.detected_codes || (d.fault_code ? [d.fault_code] : []))).size;
    const recurrence = new Map<string, number>();
    diagnostics.forEach(d => {
      (d.detected_codes || (d.fault_code ? [d.fault_code] : [])).forEach(c => {
        recurrence.set(c, (recurrence.get(c) || 0) + 1);
      });
    });
    const topRecurring = [...recurrence.entries()]
      .filter(([_, n]) => n >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    return { monthly: monthly.length, total: diagnostics.length, codeCount, topRecurring };
  }, [diagnostics]);

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4">
          <Card className="max-w-md w-full text-center">
            <CardContent className="pt-8 pb-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">Faça login para acessar</h2>
              <p className="text-muted-foreground mb-6">
                Histórico de diagnósticos disponível para usuários autenticados.
              </p>
              <Link to="/login">
                <Button variant="industrial" className="w-full">Entrar na conta</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1">
        <section className="py-8 px-4 bg-gradient-steel border-b border-border">
          <div className="container mx-auto flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <HistoryIcon className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">Histórico Técnico</h1>
              <p className="text-muted-foreground text-sm">
                Diagnósticos salvos automaticamente · Recorrência · Exportação PDF
              </p>
            </div>
          </div>
        </section>

        <section className="py-6 px-4">
          <div className="container mx-auto space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Card className="border-border bg-card/50">
                <CardContent className="pt-5">
                  <div className="flex items-center justify-between mb-2">
                    <Cpu className="w-6 h-6 text-primary" />
                    <Badge variant="outline" className="text-[10px]">TOTAL</Badge>
                  </div>
                  <div className="text-3xl font-bold tabular-nums">{stats.total}</div>
                  <p className="text-xs text-muted-foreground">Diagnósticos IA</p>
                </CardContent>
              </Card>
              <Card className="border-border bg-card/50">
                <CardContent className="pt-5">
                  <div className="flex items-center justify-between mb-2">
                    <Wrench className="w-6 h-6 text-accent" />
                    <Badge variant="outline" className="text-[10px]">MÊS</Badge>
                  </div>
                  <div className="text-3xl font-bold tabular-nums">{stats.monthly}</div>
                  <p className="text-xs text-muted-foreground">Este mês</p>
                </CardContent>
              </Card>
              <Card className="border-border bg-card/50">
                <CardContent className="pt-5">
                  <div className="flex items-center justify-between mb-2">
                    <AlertTriangle className="w-6 h-6 text-destructive" />
                    <Badge variant="outline" className="text-[10px]">ÚNICOS</Badge>
                  </div>
                  <div className="text-3xl font-bold tabular-nums">{stats.codeCount}</div>
                  <p className="text-xs text-muted-foreground">Códigos analisados</p>
                </CardContent>
              </Card>
              <Card className="border-border bg-card/50">
                <CardContent className="pt-5">
                  <div className="flex items-center justify-between mb-2">
                    <TrendingUp className="w-6 h-6 text-warning" />
                    <Badge variant="outline" className="text-[10px]">≥2x</Badge>
                  </div>
                  <div className="text-3xl font-bold tabular-nums">{stats.topRecurring.length}</div>
                  <p className="text-xs text-muted-foreground">Falhas recorrentes</p>
                </CardContent>
              </Card>
            </div>

            {/* Top Recurring */}
            {stats.topRecurring.length > 0 && (
              <Card className="border-warning/30 bg-card/50">
                <CardContent className="pt-5">
                  <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-warning" />
                    Falhas Recorrentes
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {stats.topRecurring.map(([code, n]) => (
                      <Badge key={code} variant="outline" className="font-mono">
                        {code} <span className="ml-1.5 text-warning">×{n}</span>
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por código, marca, modelo, sintoma..."
                className="pl-10"
              />
            </div>

            {/* List */}
            {isLoading ? (
              <div className="text-center py-10 text-muted-foreground text-sm">Carregando...</div>
            ) : filtered.length === 0 ? (
              <Card className="border-border bg-card/50">
                <CardContent className="py-12 text-center">
                  <HistoryIcon className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                  <h3 className="font-semibold mb-1">
                    {diagnostics.length === 0 ? "Nenhum diagnóstico salvo ainda" : "Nada encontrado"}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {diagnostics.length === 0
                      ? "Diagnósticos da IA são salvos automaticamente aqui."
                      : "Tente outros termos."}
                  </p>
                  {diagnostics.length === 0 && (
                    <Link to="/diagnostico">
                      <Button variant="industrial" className="gap-2">
                        <Wrench className="w-4 h-4" /> Iniciar diagnóstico
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-2">
                {filtered.map((d) => {
                  const expanded = expandedId === d.id;
                  return (
                    <Card key={d.id} className="border-border bg-card/50 hover:border-primary/30 transition-colors">
                      <CardContent className="p-4">
                        <button
                          onClick={() => setExpandedId(expanded ? null : d.id)}
                          className="w-full flex items-start gap-3 text-left"
                        >
                          {expanded ? <ChevronDown className="w-4 h-4 mt-1 text-primary shrink-0" /> : <ChevronRight className="w-4 h-4 mt-1 text-muted-foreground shrink-0" />}
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              {d.fault_code && (
                                <code className="text-xs font-mono font-bold text-primary px-1.5 py-0.5 rounded bg-primary/10">
                                  {d.fault_code}
                                </code>
                              )}
                              <h3 className="font-semibold text-sm text-foreground truncate">{d.title}</h3>
                              <Badge variant={d.mode === "premium" ? "default" : "outline"} className="text-[10px]">
                                {d.mode === "premium" ? "🚀 Premium" : "📴 Offline"}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                              {d.brand && <span>{d.brand}</span>}
                              {d.model && <span>· {d.model}</span>}
                              {d.year && <span>· {d.year}</span>}
                              <span className="ml-auto">{new Date(d.created_at).toLocaleString("pt-BR")}</span>
                            </div>
                          </div>
                        </button>

                        {expanded && (
                          <div className="mt-4 pt-4 border-t border-border space-y-3">
                            <div className="prose prose-sm dark:prose-invert max-w-none text-sm [&_p]:mb-2 [&_strong]:text-primary">
                              <ReactMarkdown>{d.content}</ReactMarkdown>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => exportDiagnosticPDF(d)} className="gap-1.5">
                                <Download className="w-3.5 h-3.5" /> PDF
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="gap-1.5 text-destructive hover:text-destructive"
                                onClick={() => {
                                  if (confirm("Excluir este diagnóstico?")) {
                                    deleteDiagnostic.mutate(d.id, {
                                      onSuccess: () => toast.success("Diagnóstico excluído"),
                                    });
                                  }
                                }}
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Excluir
                              </Button>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
