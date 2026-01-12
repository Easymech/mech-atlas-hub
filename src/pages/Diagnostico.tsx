import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDiagnosis, DiagnosisMessage } from "@/hooks/useDiagnosis";
import { useRelatedDocuments } from "@/hooks/useRelatedDocuments";
import { jsPDF } from "jspdf";
import {
  Send,
  Loader2,
  Bot,
  User,
  Trash2,
  Wrench,
  Zap,
  Droplets,
  Settings,
  Cog,
  AlertTriangle,
  FileText,
  BookOpen,
  Package,
  ExternalLink,
  Eye,
  Download,
} from "lucide-react";

const quickPrompts = [
  {
    icon: Zap,
    label: "Sistema Elétrico",
    prompt: "Preciso diagnosticar um problema no sistema elétrico. A máquina não está ligando.",
  },
  {
    icon: Droplets,
    label: "Sistema Hidráulico",
    prompt: "Estou com problemas no sistema hidráulico. Os movimentos estão lentos e fracos.",
  },
  {
    icon: Settings,
    label: "Motor",
    prompt: "O motor está apresentando falhas. Tem fumaça preta e perda de potência.",
  },
  {
    icon: Cog,
    label: "Transmissão",
    prompt: "A transmissão está com problemas. Está patinando ao trocar de marcha.",
  },
  {
    icon: AlertTriangle,
    label: "Código de Erro",
    prompt: "Estou com um código de erro no painel. Pode me ajudar a identificar?",
  },
];

const getTypeIcon = (type: string) => {
  switch (type) {
    case "diagram":
      return FileText;
    case "manual":
      return BookOpen;
    case "catalog":
      return Package;
    default:
      return FileText;
  }
};

const getTypeLabel = (type: string) => {
  switch (type) {
    case "diagram":
      return "Diagrama";
    case "manual":
      return "Manual";
    case "catalog":
      return "Catálogo";
    default:
      return type;
  }
};

export default function Diagnostico() {
  const [input, setInput] = useState("");
  const { messages, isLoading, error, sendMessage, clearMessages } = useDiagnosis();
  const { data: relatedDocs, isLoading: isLoadingDocs } = useRelatedDocuments(messages, messages.length >= 2);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const exportToPDF = useCallback(() => {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - margin * 2;
    let y = 20;
    
    // Title
    pdf.setFontSize(18);
    pdf.setFont("helvetica", "bold");
    pdf.text("Diagnóstico Técnico", margin, y);
    y += 10;
    
    // Date
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(100);
    pdf.text(`Gerado em: ${new Date().toLocaleString("pt-BR")}`, margin, y);
    pdf.setTextColor(0);
    y += 15;
    
    // Separator
    pdf.setDrawColor(200);
    pdf.line(margin, y, pageWidth - margin, y);
    y += 10;
    
    // Messages
    messages.forEach((msg: DiagnosisMessage) => {
      const isUser = msg.role === "user";
      const label = isUser ? "Usuário:" : "Assistente:";
      
      // Check if we need a new page
      if (y > 260) {
        pdf.addPage();
        y = 20;
      }
      
      // Role label
      pdf.setFontSize(11);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(isUser ? 41 : 22, isUser ? 98 : 163, isUser ? 255 : 74);
      pdf.text(label, margin, y);
      y += 6;
      
      // Message content
      pdf.setFont("helvetica", "normal");
      pdf.setTextColor(0);
      pdf.setFontSize(10);
      
      const lines = pdf.splitTextToSize(msg.content, maxWidth);
      lines.forEach((line: string) => {
        if (y > 280) {
          pdf.addPage();
          y = 20;
        }
        pdf.text(line, margin, y);
        y += 5;
      });
      
      y += 8;
    });
    
    // Related documents section
    if (relatedDocs && relatedDocs.length > 0) {
      if (y > 230) {
        pdf.addPage();
        y = 20;
      }
      
      y += 5;
      pdf.setDrawColor(200);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 10;
      
      pdf.setFontSize(14);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(0);
      pdf.text("Documentos Relacionados", margin, y);
      y += 10;
      
      pdf.setFontSize(10);
      pdf.setFont("helvetica", "normal");
      
      relatedDocs.forEach((doc) => {
        if (y > 275) {
          pdf.addPage();
          y = 20;
        }
        const typeLabel = getTypeLabel(doc.type);
        const text = `• [${typeLabel}] ${doc.title}${doc.brand ? ` - ${doc.brand}` : ""}`;
        const lines = pdf.splitTextToSize(text, maxWidth);
        lines.forEach((line: string) => {
          if (y > 280) {
            pdf.addPage();
            y = 20;
          }
          pdf.text(line, margin, y);
          y += 5;
        });
        y += 3;
      });
    }
    
    pdf.save(`diagnostico-${Date.now()}.pdf`);
  }, [messages, relatedDocs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage(input.trim());
    setInput("");
  };

  const handleQuickPrompt = (prompt: string) => {
    if (isLoading) return;
    sendMessage(prompt);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <Wrench className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Diagnóstico Guiado por IA
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Descreva o problema que você está enfrentando e a IA irá guiá-lo através 
              de perguntas para identificar a causa e sugerir soluções.
            </p>
          </div>

          {/* Quick Prompts */}
          {messages.length === 0 && (
            <div className="mb-8">
              <p className="text-sm text-muted-foreground mb-4 text-center">
                Selecione um tipo de problema ou descreva o seu caso:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {quickPrompts.map((item) => (
                  <Button
                    key={item.label}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickPrompt(item.prompt)}
                    className="flex items-center gap-2"
                    disabled={isLoading}
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Chat Area */}
          <Card className="border-border bg-card/50 backdrop-blur">
            <CardContent className="p-0">
              {/* Messages */}
              <ScrollArea className="h-[400px] md:h-[500px]" ref={scrollRef}>
                <div className="p-4 space-y-4">
                  {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
                      <Bot className="w-12 h-12 mb-4 opacity-50" />
                      <p className="text-center">
                        Olá! Sou seu assistente de diagnóstico.
                        <br />
                        Descreva o problema que você está enfrentando.
                      </p>
                    </div>
                  ) : (
                    messages.map((msg, i) => (
                      <div
                        key={i}
                        className={`flex gap-3 ${
                          msg.role === "user" ? "justify-end" : "justify-start"
                        }`}
                      >
                        {msg.role === "assistant" && (
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <Bot className="w-4 h-4 text-primary" />
                          </div>
                        )}
                        <div
                          className={`max-w-[80%] rounded-lg px-4 py-3 ${
                            msg.role === "user"
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-foreground"
                          }`}
                        >
                          <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                        </div>
                        {msg.role === "user" && (
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                            <User className="w-4 h-4 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                    ))
                  )}
                  {isLoading && messages[messages.length - 1]?.role === "user" && (
                    <div className="flex gap-3 justify-start">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Loader2 className="w-4 h-4 text-primary animate-spin" />
                      </div>
                      <div className="bg-muted rounded-lg px-4 py-3">
                        <p className="text-sm text-muted-foreground">Analisando...</p>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Error */}
              {error && (
                <div className="px-4 py-2 border-t border-border">
                  <Badge variant="destructive" className="text-xs">
                    {error}
                  </Badge>
                </div>
              )}

              {/* Input */}
              <div className="border-t border-border p-4">
                <form onSubmit={handleSubmit} className="flex gap-2">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Descreva o problema ou responda a pergunta..."
                    className="min-h-[60px] max-h-[120px] resize-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit(e);
                      }
                    }}
                    disabled={isLoading}
                  />
                  <div className="flex flex-col gap-2">
                    <Button
                      type="submit"
                      size="icon"
                      disabled={!input.trim() || isLoading}
                      className="h-10 w-10"
                    >
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                    {messages.length > 0 && (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={exportToPDF}
                          className="h-10 w-10"
                          title="Exportar PDF"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={clearMessages}
                          className="h-10 w-10"
                          title="Limpar conversa"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </form>
              </div>
            </CardContent>
          </Card>

          {/* Related Documents */}
          {messages.length >= 2 && relatedDocs && relatedDocs.length > 0 && (
            <Card className="mt-6 border-border bg-card/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  Documentos Relacionados
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {relatedDocs.map((doc) => {
                    const TypeIcon = getTypeIcon(doc.type);
                    return (
                      <Link
                        key={doc.id}
                        to={`/conteudo/${doc.id}`}
                        className="group flex items-start gap-3 p-3 rounded-lg border border-border bg-background hover:border-primary/50 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                          <TypeIcon className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                            {doc.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="secondary" className="text-xs">
                              {getTypeLabel(doc.type)}
                            </Badge>
                            {doc.brand && (
                              <span className="text-xs text-muted-foreground">{doc.brand}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                            <Eye className="w-3 h-3" />
                            {doc.views?.toLocaleString()}
                          </div>
                        </div>
                        <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary flex-shrink-0" />
                      </Link>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Loading Related Docs */}
          {messages.length >= 2 && isLoadingDocs && (
            <Card className="mt-6 border-border bg-card/50">
              <CardContent className="py-6">
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Buscando documentos relacionados...</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tips */}
          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground">
              💡 Dica: Seja específico sobre a marca, modelo e sintomas para um diagnóstico mais preciso.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
