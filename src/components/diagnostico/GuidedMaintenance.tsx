import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  ClipboardCheck,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Circle,
  RotateCcw,
  Download,
  ListChecks,
  StickyNote,
} from "lucide-react";
import { jsPDF } from "jspdf";
import { toast } from "sonner";
import { DiagnosisMessage } from "@/hooks/useDiagnosis";

interface ChecklistStep {
  id: string;
  text: string;
  completed: boolean;
  note: string;
}

interface ChecklistSection {
  title: string;
  icon: string;
  steps: ChecklistStep[];
}

function extractChecklist(messages: DiagnosisMessage[]): ChecklistSection[] {
  const assistantMessages = messages.filter((m) => m.role === "assistant");
  if (assistantMessages.length === 0) return [];

  const lastMsg = assistantMessages[assistantMessages.length - 1].content;
  const sections: ChecklistSection[] = [];

  // Parse numbered lists and known section headers from the AI response
  const sectionPatterns = [
    { regex: /(?:🔍|Testes?\s*Recomendados?|Diagnóstico\s*Passo|Step.by.Step)/i, title: "Testes Recomendados", icon: "🔍" },
    { regex: /(?:🛠|Soluç|Ações?\s*Recomendad|Reparo|Solução)/i, title: "Ações de Reparo", icon: "🛠" },
    { regex: /(?:⚠️|Causas?\s*Prováv|Verificar|Inspeç)/i, title: "Verificações", icon: "⚠️" },
  ];

  // Split by markdown headers or emoji-prefixed lines
  const blocks = lastMsg.split(/\n(?=#{1,3}\s|(?:🔍|🛠|⚠️|✔|📌|📊)|\*\*[A-ZÀ-Ú])/);

  let currentSection: ChecklistSection | null = null;
  let stepCounter = 0;

  for (const block of blocks) {
    const lines = block.split("\n");

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      // Check if this is a section header
      const isHeader =
        trimmed.startsWith("##") ||
        trimmed.startsWith("**") ||
        sectionPatterns.some((p) => p.regex.test(trimmed));

      if (isHeader) {
        const matched = sectionPatterns.find((p) => p.regex.test(trimmed));
        const cleanTitle = trimmed
          .replace(/^#{1,3}\s*/, "")
          .replace(/\*\*/g, "")
          .replace(/^[🔍🛠⚠️✔📌📊🔧🚀]\s*/, "")
          .trim();

        if (cleanTitle.length > 2 && cleanTitle.length < 80) {
          currentSection = {
            title: cleanTitle || matched?.title || "Procedimento",
            icon: matched?.icon || "📋",
            steps: [],
          };
          sections.push(currentSection);
        }
        continue;
      }

      // Check if this is a step (numbered or bulleted)
      const stepMatch = trimmed.match(
        /^(?:\d+[\.\)]\s*|[-•*]\s+|✅\s*|✔\s*|→\s*)(.+)/
      );
      if (stepMatch && currentSection) {
        stepCounter++;
        currentSection.steps.push({
          id: `step-${stepCounter}`,
          text: stepMatch[1].replace(/\*\*/g, "").trim(),
          completed: false,
          note: "",
        });
      } else if (stepMatch && !currentSection) {
        // Create default section
        currentSection = { title: "Procedimento de Diagnóstico", icon: "📋", steps: [] };
        sections.push(currentSection);
        stepCounter++;
        currentSection.steps.push({
          id: `step-${stepCounter}`,
          text: stepMatch[1].replace(/\*\*/g, "").trim(),
          completed: false,
          note: "",
        });
      }
    }
  }

  // Filter out empty sections
  return sections.filter((s) => s.steps.length > 0);
}

interface GuidedMaintenanceProps {
  messages: DiagnosisMessage[];
}

export function GuidedMaintenance({ messages }: GuidedMaintenanceProps) {
  const initialSections = useMemo(() => extractChecklist(messages), [messages]);
  const [sections, setSections] = useState<ChecklistSection[]>(initialSections);
  const [expandedSections, setExpandedSections] = useState<Set<number>>(
    new Set(initialSections.map((_, i) => i))
  );
  const [noteOpen, setNoteOpen] = useState<string | null>(null);

  // Sync when messages change
  useMemo(() => {
    const newSections = extractChecklist(messages);
    if (newSections.length > 0 && JSON.stringify(newSections.map(s => s.steps.map(st => st.text))) !== JSON.stringify(sections.map(s => s.steps.map(st => st.text)))) {
      setSections(newSections);
      setExpandedSections(new Set(newSections.map((_, i) => i)));
    }
  }, [messages]);

  const totalSteps = sections.reduce((a, s) => a + s.steps.length, 0);
  const completedSteps = sections.reduce(
    (a, s) => a + s.steps.filter((st) => st.completed).length,
    0
  );
  const progress = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  if (totalSteps === 0) return null;

  const toggleStep = (sectionIdx: number, stepId: string) => {
    setSections((prev) =>
      prev.map((s, si) =>
        si === sectionIdx
          ? {
              ...s,
              steps: s.steps.map((st) =>
                st.id === stepId ? { ...st, completed: !st.completed } : st
              ),
            }
          : s
      )
    );
  };

  const updateNote = (sectionIdx: number, stepId: string, note: string) => {
    setSections((prev) =>
      prev.map((s, si) =>
        si === sectionIdx
          ? { ...s, steps: s.steps.map((st) => (st.id === stepId ? { ...st, note } : st)) }
          : s
      )
    );
  };

  const toggleSection = (idx: number) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
  };

  const resetAll = () => {
    setSections((prev) =>
      prev.map((s) => ({ ...s, steps: s.steps.map((st) => ({ ...st, completed: false, note: "" })) }))
    );
    toast.info("Checklist reiniciado.");
  };

  const exportChecklistPDF = () => {
    const pdf = new jsPDF();
    const margin = 20;
    let y = 20;

    pdf.setFontSize(16);
    pdf.setFont("helvetica", "bold");
    pdf.text("MecTech AI - Checklist de Manutencao", margin, y);
    y += 8;
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(100);
    pdf.text(`Progresso: ${completedSteps}/${totalSteps} (${progress}%) | ${new Date().toLocaleString("pt-BR")}`, margin, y);
    pdf.setTextColor(0);
    y += 12;

    sections.forEach((section) => {
      if (y > 260) { pdf.addPage(); y = 20; }
      pdf.setFontSize(12);
      pdf.setFont("helvetica", "bold");
      pdf.text(`${section.icon} ${section.title}`, margin, y);
      y += 8;

      section.steps.forEach((step) => {
        if (y > 270) { pdf.addPage(); y = 20; }
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "normal");
        const check = step.completed ? "[X]" : "[ ]";
        const lines = pdf.splitTextToSize(`${check} ${step.text}`, 160);
        lines.forEach((line: string) => {
          pdf.text(line, margin + 5, y);
          y += 5;
        });
        if (step.note) {
          pdf.setTextColor(100);
          pdf.text(`   Nota: ${step.note}`, margin + 10, y);
          pdf.setTextColor(0);
          y += 5;
        }
        y += 2;
      });
      y += 5;
    });

    pdf.save(`checklist-manutencao-${Date.now()}.pdf`);
    toast.success("Checklist exportado em PDF!");
  };

  return (
    <Card className="border-primary/20 bg-card/80 backdrop-blur mt-4">
      <CardHeader className="pb-3 pt-4 px-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-primary" />
            Manutenção Guiada
          </CardTitle>
          <div className="flex items-center gap-1.5">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={resetAll} title="Reiniciar">
              <RotateCcw className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={exportChecklistPDF} title="Exportar PDF">
              <Download className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <div className="space-y-1.5 mt-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{completedSteps} de {totalSteps} etapas concluídas</span>
            <span className="font-semibold text-primary">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
          {progress === 100 && (
            <Badge className="bg-success text-primary-foreground text-xs mt-1">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              Manutenção concluída!
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="px-4 pb-4 pt-0 space-y-2">
        {sections.map((section, sIdx) => (
          <Collapsible
            key={sIdx}
            open={expandedSections.has(sIdx)}
            onOpenChange={() => toggleSection(sIdx)}
          >
            <CollapsibleTrigger className="flex items-center gap-2 w-full p-2 rounded-lg hover:bg-muted/50 transition-colors text-left">
              {expandedSections.has(sIdx) ? (
                <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              )}
              <span className="text-sm">{section.icon}</span>
              <span className="text-sm font-medium flex-1">{section.title}</span>
              <Badge variant="outline" className="text-xs">
                {section.steps.filter((s) => s.completed).length}/{section.steps.length}
              </Badge>
            </CollapsibleTrigger>

            <CollapsibleContent className="pl-6 space-y-1 mt-1">
              {section.steps.map((step) => (
                <div key={step.id} className="group">
                  <div
                    className={`flex items-start gap-2.5 p-2 rounded-lg transition-colors ${
                      step.completed ? "bg-success/5" : "hover:bg-muted/30"
                    }`}
                  >
                    <Checkbox
                      checked={step.completed}
                      onCheckedChange={() => toggleStep(sIdx, step.id)}
                      className="mt-0.5"
                    />
                    <span
                      className={`text-sm flex-1 ${
                        step.completed ? "line-through text-muted-foreground" : "text-foreground"
                      }`}
                    >
                      {step.text}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => setNoteOpen(noteOpen === step.id ? null : step.id)}
                      title="Adicionar nota"
                    >
                      <StickyNote className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  {noteOpen === step.id && (
                    <div className="pl-7 pr-2 pb-2">
                      <Textarea
                        value={step.note}
                        onChange={(e) => updateNote(sIdx, step.id, e.target.value)}
                        placeholder="Adicionar observação..."
                        className="min-h-[40px] max-h-[80px] text-xs resize-none"
                      />
                    </div>
                  )}
                  {step.note && noteOpen !== step.id && (
                    <p className="text-xs text-muted-foreground pl-7 pb-1 italic">📝 {step.note}</p>
                  )}
                </div>
              ))}
            </CollapsibleContent>
          </Collapsible>
        ))}
      </CardContent>
    </Card>
  );
}
