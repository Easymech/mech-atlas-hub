import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FlaskConical,
  ArrowRightCircle,
  AlertTriangle,
  Wrench,
  Gauge,
} from "lucide-react";
import { DiagnosisMessage } from "@/hooks/useDiagnosis";

interface ParsedSection {
  key: "causas" | "testes" | "solucoes" | "proximos";
  title: string;
  items: string[];
}

interface ParsedDiagnosis {
  severity: string | null;
  sections: ParsedSection[];
}

const SECTION_MATCHERS: { key: ParsedSection["key"]; regex: RegExp; title: string }[] = [
  { key: "causas", regex: /causas?\s*(prováv|possív)?/i, title: "Causas Prováveis" },
  { key: "testes", regex: /testes?\s*(recomendados?|técnicos?)?|verificações/i, title: "Testes Recomendados" },
  { key: "solucoes", regex: /soluç|ações?\s*(recomendad|de\s*reparo)?|reparo/i, title: "Ações de Reparo" },
  { key: "proximos", regex: /pr[óo]ximos?\s*passos?|recomendaç/i, title: "Próximos Passos" },
];

function parseDiagnosis(content: string): ParsedDiagnosis {
  const lines = content.split("\n");
  const sections: ParsedSection[] = [];
  let current: ParsedSection | null = null;
  let severity: string | null = null;

  const flush = () => {
    if (current && current.items.length > 0) sections.push(current);
    current = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const sevMatch = line.match(/gravidade|severidade|risco/i);
    if (sevMatch && /🟢|🟡|🟠|🔴|baixo|médio|medio|alto|crítico|critico/i.test(line)) {
      const m = line.match(/🔴|🟠|🟡|🟢|crítico|critico|alto|médio|medio|baixo/i);
      if (m) severity = m[0];
    }

    // Section header detection (markdown header, bold line, or emoji-prefixed title)
    const headerText = line
      .replace(/^#{1,4}\s*/, "")
      .replace(/^[🔍🛠️⚠️✔📌📊🧪➡️🔧🚀✅📋]\s*/u, "")
      .replace(/\*\*/g, "")
      .trim();
    const isHeaderish =
      /^#{1,4}\s/.test(line) ||
      /^\*\*[^*]+\*\*:?\s*$/.test(line) ||
      /^[🔍🛠️⚠️🧪➡️📋✅]\s*\*\*/u.test(line);

    if (isHeaderish) {
      const matcher = SECTION_MATCHERS.find((s) => s.regex.test(headerText));
      if (matcher) {
        flush();
        current = { key: matcher.key, title: matcher.title, items: [] };
        continue;
      }
    }

    const itemMatch = line.match(/^(?:\d+[\.\)]\s*|[-•*]\s+|✅\s*|✔\s*|→\s*)(.+)/);
    if (itemMatch && current) {
      const text = itemMatch[1].replace(/\*\*/g, "").trim();
      if (text.length > 3) current.items.push(text);
    }
  }
  flush();

  // Deduplicate sections by key, merging items
  const merged: ParsedSection[] = [];
  for (const s of sections) {
    const existing = merged.find((m) => m.key === s.key);
    if (existing) existing.items.push(...s.items);
    else merged.push({ ...s });
  }

  return { severity, sections: merged };
}

const SECTION_STYLE: Record<ParsedSection["key"], { icon: typeof FlaskConical; accent: string }> = {
  causas: { icon: AlertTriangle, accent: "text-warning" },
  testes: { icon: FlaskConical, accent: "text-primary" },
  solucoes: { icon: Wrench, accent: "text-success" },
  proximos: { icon: ArrowRightCircle, accent: "text-accent" },
};

interface DiagnosisSummaryProps {
  messages: DiagnosisMessage[];
}

export function DiagnosisSummary({ messages }: DiagnosisSummaryProps) {
  const parsed = useMemo(() => {
    const last = [...messages].reverse().find((m) => m.role === "assistant");
    if (!last?.content) return null;
    // Don't show summary for "not found" responses
    if (/não encontrado|nenhum dado encontrado/i.test(last.content)) return null;
    const result = parseDiagnosis(last.content);
    return result.sections.length > 0 ? result : null;
  }, [messages]);

  if (!parsed) return null;

  const testes = parsed.sections.find((s) => s.key === "testes");
  const proximos = parsed.sections.find((s) => s.key === "proximos");
  const others = parsed.sections.filter((s) => s.key !== "testes" && s.key !== "proximos");

  return (
    <Card className="border-primary/20 bg-card/80 backdrop-blur mt-4">
      <CardHeader className="pb-3 pt-4 px-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Gauge className="w-5 h-5 text-primary" />
            Resumo do Diagnóstico
          </CardTitle>
          {parsed.severity && (
            <Badge variant="outline" className="text-xs font-semibold">
              Gravidade: {parsed.severity}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="px-4 pb-4 pt-0 space-y-3">
        {/* Testes Recomendados — destaque principal */}
        {testes && (
          <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
            <div className="flex items-center gap-2 mb-2">
              <FlaskConical className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">Testes Recomendados</span>
              <Badge variant="secondary" className="text-[10px]">{testes.items.length}</Badge>
            </div>
            <ol className="space-y-1.5">
              {testes.items.map((item, i) => (
                <li key={i} className="flex gap-2 text-sm text-foreground">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Próximos Passos */}
        {proximos && (
          <div className="rounded-lg border border-accent/30 bg-accent/5 p-3">
            <div className="flex items-center gap-2 mb-2">
              <ArrowRightCircle className="w-4 h-4 text-accent" />
              <span className="text-sm font-semibold text-foreground">Próximos Passos</span>
            </div>
            <ul className="space-y-1.5">
              {proximos.items.map((item, i) => (
                <li key={i} className="flex gap-2 text-sm text-foreground">
                  <ArrowRightCircle className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Demais seções (causas, reparo) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {others.map((section) => {
            const style = SECTION_STYLE[section.key];
            const Icon = style.icon;
            return (
              <div key={section.key} className="rounded-lg border border-border bg-muted/30 p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Icon className={`w-4 h-4 ${style.accent}`} />
                  <span className="text-sm font-semibold text-foreground">{section.title}</span>
                </div>
                <ul className="space-y-1">
                  {section.items.map((item, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex gap-1.5">
                      <span className="text-primary">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
