import { useState } from "react";
import { Stethoscope, Search, Loader2, ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { DiagnosticTrail } from "@/components/fault-codes/DiagnosticTrail";
import type { FaultCode } from "@/hooks/useFaultCodes";

const STOPWORDS = new Set([
  "que","com","para","uma","sem","por","quando","muito","está","esta","fica","ficou","mas","dos","das","nos","nas","meu","minha","após","apos","depois","tem","não","nao","sim","ele","ela","isso","esse","essa","mais","menos","quase","sempre","vezes","carro","maquina","máquina","motor","veiculo","veículo",
]);

const EXAMPLES = [
  "Motor falhando em marcha lenta, perda de potência e fumaça preta",
  "Luz de injeção acesa, consumo alto de combustível",
  "Superaquecimento e ventoinha não liga",
  "Trocas de marcha bruscas e patinando",
];

function tokenize(text: string): string[] {
  const words = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w));
  // radical simples: remove plural/sufixos comuns para ampliar a correspondência
  const stems = words.map((w) => (w.length > 6 ? w.slice(0, w.length - 2) : w.replace(/s$/, "")));
  return Array.from(new Set(stems)).slice(0, 12);
}

interface Result {
  fault: FaultCode;
  score: number;
  matched: string[];
}

const severityLabel: Record<string, string> = { critical: "Crítica", high: "Alta", medium: "Média", low: "Baixa" };

export default function BuscaSintomas() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Result[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const search = async (input = text) => {
    const terms = tokenize(input);
    if (terms.length === 0) {
      setError("Descreva os sintomas com mais detalhes (ex: falha, fumaça, superaquecimento).");
      return;
    }
    setLoading(true);
    setError(null);
    setOpen(null);
    const { data: ranked, error: rpcErr } = await supabase.rpc("search_by_symptoms" as never, { terms, max_results: 15 } as never);
    if (rpcErr) {
      setError("Não foi possível realizar a busca. Tente novamente.");
      setLoading(false);
      return;
    }
    const list = (ranked as unknown as { id: string; score: number; matched: string[] }[]) ?? [];
    if (list.length === 0) {
      setResults([]);
      setLoading(false);
      return;
    }
    const { data: faults } = await supabase.from("fault_codes").select("*").in("id", list.map((r) => r.id));
    const byId = new Map((faults ?? []).map((f) => [f.id, f as unknown as FaultCode]));
    setResults(list.filter((r) => byId.has(r.id)).map((r) => ({ fault: byId.get(r.id)!, score: r.score, matched: r.matched })));
    setLoading(false);
  };

  const maxScore = results?.[0]?.score || 1;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center gap-3 mb-2">
          <Stethoscope className="w-7 h-7 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">Busca por Sintomas</h1>
        </div>
        <p className="text-muted-foreground mb-6">
          Descreva o que o veículo ou máquina apresenta. O sistema cruza o texto com sintomas e causas registrados no banco técnico e sugere os DTCs mais prováveis.
        </p>

        <div className="bg-card border border-border rounded-xl p-4 mb-4">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ex: motor falhando em marcha lenta, perda de potência, fumaça preta no escape..."
            className="min-h-[110px] mb-3"
            onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) search(); }}
          />
          <div className="flex flex-wrap items-center gap-2 justify-between">
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button key={ex} type="button" onClick={() => { setText(ex); search(ex); }}
                  className="text-xs px-2 py-1 rounded-md border border-border text-muted-foreground hover:text-foreground hover:border-primary transition-colors">
                  {ex}
                </button>
              ))}
            </div>
            <Button onClick={() => search()} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
              Analisar sintomas
            </Button>
          </div>
        </div>

        <div className="flex items-start gap-2 text-xs text-muted-foreground mb-6">
          <AlertTriangle className="w-4 h-4 shrink-0 text-warning" />
          Sugestões baseadas exclusivamente em códigos SAE/OBD genéricos do banco local. Confirme sempre com leitura do scanner antes de substituir peças.
        </div>

        {error && <p className="text-destructive mb-4">{error}</p>}

        {results && results.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            Nenhum código compatível encontrado em bases técnicas confiáveis. Tente outros termos.
          </div>
        )}

        <div className="space-y-3">
          {results?.map(({ fault, score, matched }, idx) => {
            const pct = Math.round((score / maxScore) * 100);
            const isOpen = open === fault.id;
            return (
              <div key={fault.id} className="bg-card border border-border rounded-xl overflow-hidden">
                <button type="button" onClick={() => setOpen(isOpen ? null : fault.id)} className="w-full text-left p-4 hover:bg-secondary/40 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-xs text-muted-foreground">#{idx + 1}</span>
                        <span className="font-mono font-bold text-primary">{fault.code}</span>
                        {fault.severity && <Badge variant="outline">{severityLabel[fault.severity] ?? fault.severity}</Badge>}
                        <Badge variant="secondary">{fault.system}</Badge>
                      </div>
                      <p className="text-foreground">{fault.description}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {matched.map((m) => <Badge key={m} variant="outline" className="text-xs">{m}</Badge>)}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-semibold text-foreground">{pct}%</div>
                      <div className="text-xs text-muted-foreground">compatibilidade</div>
                      {isOpen ? <ChevronUp className="w-4 h-4 ml-auto mt-1" /> : <ChevronDown className="w-4 h-4 ml-auto mt-1" />}
                    </div>
                  </div>
                  <div className="h-1 bg-muted rounded mt-3">
                    <div className="h-1 bg-primary rounded" style={{ width: `${pct}%` }} />
                  </div>
                </button>
                {isOpen && (
                  <div className="border-t border-border p-4">
                    <DiagnosticTrail fault={fault} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
