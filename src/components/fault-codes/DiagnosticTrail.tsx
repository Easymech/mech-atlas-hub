import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  AlertCircle,
  TestTube,
  Wrench,
  CheckCircle2,
  RotateCcw,
  Download,
  Route,
} from "lucide-react";
import { jsPDF } from "jspdf";
import { toast } from "sonner";
import type { FaultCode } from "@/hooks/useFaultCodes";

type StageKey = "symptoms" | "tests" | "causes" | "solutions";

interface Stage {
  key: StageKey;
  title: string;
  hint: string;
  icon: typeof AlertCircle;
  items: string[];
}

interface DiagnosticTrailProps {
  fault: FaultCode;
}

function storageKey(code: string) {
  return `mectech:trail:${code}`;
}

export function DiagnosticTrail({ fault }: DiagnosticTrailProps) {
  const stages = useMemo<Stage[]>(() => {
    const tests = [
      ...(fault.step_by_step_diagnosis ?? []),
      ...(fault.recommended_tests ?? []),
    ];
    return [
      {
        key: "symptoms",
        title: "1. Sintomas confirmados",
        hint: "Confirme em campo o que a máquina apresenta",
        icon: AlertCircle,
        items: fault.symptoms ?? [],
      },
      {
        key: "tests",
        title: "2. Testes executados",
        hint: "Meça antes de trocar peça",
        icon: TestTube,
        items: tests,
      },
      {
        key: "causes",
        title: "3. Causas prováveis isoladas",
        hint: "Marque a causa comprovada pelos testes",
        icon: Wrench,
        items: fault.probable_causes ?? [],
      },
      {
        key: "solutions",
        title: "4. Soluções aplicadas",
        hint: "Registre o reparo realizado",
        icon: CheckCircle2,
        items: fault.solutions ?? [],
      },
    ].filter((s) => s.items.length > 0) as Stage[];
  }, [fault]);

  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey(fault.code));
      setChecked(raw ? JSON.parse(raw) : {});
    } catch {
      setChecked({});
    }
  }, [fault.code]);

  const persist = (next: Record<string, boolean>) => {
    setChecked(next);
    try {
      localStorage.setItem(storageKey(fault.code), JSON.stringify(next));
    } catch {
      /* storage indisponível */
    }
  };

  if (stages.length === 0) return null;

  const total = stages.reduce((a, s) => a + s.items.length, 0);
  const done = stages.reduce(
    (a, s) => a + s.items.filter((_, i) => checked[`${s.key}-${i}`]).length,
    0
  );
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  const toggle = (id: string) => persist({ ...checked, [id]: !checked[id] });

  const reset = () => {
    persist({});
    toast.info("Trilha de diagnóstico reiniciada.");
  };

  const exportPDF = () => {
    const pdf = new jsPDF();
    const margin = 18;
    let y = 20;

    pdf.setFontSize(15);
    pdf.setFont("helvetica", "bold");
    pdf.text(`Trilha de Diagnostico - ${fault.code}`, margin, y);
    y += 7;
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(100);
    pdf.splitTextToSize(fault.description, 170).forEach((line: string) => {
      pdf.text(line, margin, y);
      y += 5;
    });
    pdf.text(
      `Progresso: ${done}/${total} (${progress}%) | ${new Date().toLocaleString("pt-BR")}`,
      margin,
      y
    );
    pdf.setTextColor(0);
    y += 10;

    stages.forEach((stage) => {
      if (y > 262) {
        pdf.addPage();
        y = 20;
      }
      pdf.setFontSize(12);
      pdf.setFont("helvetica", "bold");
      pdf.text(stage.title, margin, y);
      y += 7;
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      stage.items.forEach((item, i) => {
        const mark = checked[`${stage.key}-${i}`] ? "[X]" : "[ ]";
        pdf.splitTextToSize(`${mark} ${item}`, 160).forEach((line: string) => {
          if (y > 275) {
            pdf.addPage();
            y = 20;
          }
          pdf.text(line, margin + 4, y);
          y += 5;
        });
      });
      y += 5;
    });

    pdf.save(`trilha-${fault.code.replace(/\s+/g, "-")}.pdf`);
    toast.success("Trilha exportada em PDF!");
  };

  return (
    <div className="rounded-lg border border-primary/25 bg-muted/30 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h4 className="font-semibold text-foreground flex items-center gap-2">
            <Route className="w-4 h-4 text-primary" />
            Trilha de Diagnóstico
          </h4>
          <p className="text-xs text-muted-foreground mt-1">
            Sintomas → Testes → Causas → Soluções. Checklist salvo neste dispositivo.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="font-mono text-xs">
            {done}/{total}
          </Badge>
          <Button type="button" variant="ghost" size="sm" onClick={reset} className="h-9">
            <RotateCcw className="w-4 h-4 mr-1" />
            Reiniciar
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={exportPDF} className="h-9">
            <Download className="w-4 h-4 mr-1" />
            PDF
          </Button>
        </div>
      </div>

      <Progress value={progress} className="h-2 mt-3" />

      <div className="mt-4 space-y-4">
        {stages.map((stage, si) => {
          const Icon = stage.icon;
          const stageDone = stage.items.every((_, i) => checked[`${stage.key}-${i}`]);
          return (
            <div key={stage.key} className="relative pl-6">
              {si < stages.length - 1 && (
                <span className="absolute left-[9px] top-6 bottom-[-1rem] w-px bg-border" />
              )}
              <span
                className={`absolute left-0 top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full border ${
                  stageDone ? "border-primary bg-primary/20" : "border-border bg-background"
                }`}
              >
                <Icon className={`h-3 w-3 ${stageDone ? "text-primary" : "text-muted-foreground"}`} />
              </span>
              <p className="text-sm font-semibold text-foreground">{stage.title}</p>
              <p className="text-xs text-muted-foreground">{stage.hint}</p>
              <ul className="mt-2 space-y-2">
                {stage.items.map((item, i) => {
                  const id = `${stage.key}-${i}`;
                  const isChecked = !!checked[id];
                  return (
                    <li key={id} className="flex items-start gap-2">
                      <Checkbox
                        id={`${fault.id}-${id}`}
                        checked={isChecked}
                        onCheckedChange={() => toggle(id)}
                        className="mt-0.5"
                      />
                      <label
                        htmlFor={`${fault.id}-${id}`}
                        className={`text-sm leading-snug cursor-pointer ${
                          isChecked ? "text-muted-foreground line-through" : "text-foreground"
                        }`}
                      >
                        {item}
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
