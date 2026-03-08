import { useState, useRef, useEffect, useCallback } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDiagnosis, DiagnosisMessage } from "@/hooks/useDiagnosis";
import { useVoiceSearch } from "@/hooks/useVoiceSearch";
import { useSubscription } from "@/hooks/useSubscription";
import { PaywallOverlay } from "@/components/PaywallOverlay";
import { ImageUpload } from "@/components/diagnostico/ImageUpload";
import { OcrScanner } from "@/components/diagnostico/OcrScanner";
import { jsPDF } from "jspdf";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import {
  Send,
  Loader2,
  Bot,
  User,
  Trash2,
  Cpu,
  Zap,
  Droplets,
  Settings,
  Cog,
  AlertTriangle,
  Download,
  Mic,
  MicOff,
  Sparkles,
} from "lucide-react";

const quickPrompts = [
  {
    icon: Zap,
    label: "Sistema Elétrico",
    prompt: "A máquina não está ligando. Preciso diagnosticar um problema no sistema elétrico.",
  },
  {
    icon: Droplets,
    label: "Sistema Hidráulico",
    prompt: "Os movimentos estão lentos e fracos. Parece problema hidráulico.",
  },
  {
    icon: Settings,
    label: "Motor",
    prompt: "O motor está com fumaça preta e perda de potência. O que pode ser?",
  },
  {
    icon: Cog,
    label: "Transmissão",
    prompt: "A transmissão está patinando ao trocar de marcha.",
  },
  {
    icon: AlertTriangle,
    label: "Código de Erro",
    prompt: "Tenho um código de erro no painel. Pode me ajudar a entender?",
  },
];

function MessageBubble({ msg }: { msg: DiagnosisMessage }) {
  const isUser = msg.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
          <Bot className="w-4 h-4 text-primary" />
        </div>
      )}
      <div
        className={`max-w-[80%] rounded-lg px-4 py-3 ${
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-foreground"
        }`}
      >
        {/* Show attached images */}
        {msg.images && msg.images.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-2">
            {msg.images.map((url, i) => (
              <img
                key={i}
                src={url}
                alt={`Anexo ${i + 1}`}
                className="w-24 h-24 object-cover rounded-md border border-primary-foreground/20"
              />
            ))}
          </div>
        )}
        {isUser ? (
          <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none text-sm [&_p]:mb-2 [&_ul]:mb-2 [&_ol]:mb-2">
            <ReactMarkdown>{msg.content}</ReactMarkdown>
          </div>
        )}
      </div>
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
          <User className="w-4 h-4 text-muted-foreground" />
        </div>
      )}
    </div>
  );
}

export default function Diagnostico() {
  const [input, setInput] = useState("");
  const [pendingImages, setPendingImages] = useState<string[]>([]);
  const { messages, isLoading, error, sendMessage, clearMessages } = useDiagnosis();
  const { hasAccess } = useSubscription();
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleOcrCodes = useCallback((codes: string[], imageUrl: string) => {
    const prompt = `Encontrei os seguintes códigos de erro no painel via scanner OCR: ${codes.join(", ")}. Por favor, analise cada código e forneça diagnóstico completo.`;
    sendMessage(prompt, [imageUrl]);
  }, [sendMessage]);

  const handleVoiceResult = useCallback((transcript: string) => {
    setInput(transcript);
    toast.success(`Voz reconhecida: "${transcript}"`);
  }, []);

  const handleVoiceError = useCallback((error: string) => {
    toast.error(error);
  }, []);

  const { isListening, isSupported, transcript, toggleListening } = useVoiceSearch({
    onResult: handleVoiceResult,
    onError: handleVoiceError,
  });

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
    
    pdf.setFontSize(18);
    pdf.setFont("helvetica", "bold");
    pdf.text("Diagnóstico Técnico - MecTechPro", margin, y);
    y += 10;
    
    pdf.setFontSize(10);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(100);
    pdf.text(`Gerado em: ${new Date().toLocaleString("pt-BR")}`, margin, y);
    pdf.setTextColor(0);
    y += 15;
    
    pdf.setDrawColor(200);
    pdf.line(margin, y, pageWidth - margin, y);
    y += 10;
    
    messages.forEach((msg: DiagnosisMessage) => {
      const isUser = msg.role === "user";
      const label = isUser ? "Usuário:" : "Assistente IA:";
      
      if (y > 260) {
        pdf.addPage();
        y = 20;
      }
      
      pdf.setFontSize(11);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(isUser ? 41 : 22, isUser ? 98 : 163, isUser ? 255 : 74);
      pdf.text(label, margin, y);
      y += 6;
      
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
    
    pdf.save(`diagnostico-mectechpro-${Date.now()}.pdf`);
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && pendingImages.length === 0) || isLoading) return;
    const text = input.trim() || (pendingImages.length > 0 ? "Analise esta(s) imagem(ns) e forneça diagnóstico técnico." : "");
    sendMessage(text, pendingImages.length > 0 ? pendingImages : undefined);
    setInput("");
    setPendingImages([]);
  };

  const handleQuickPrompt = (prompt: string) => {
    if (isLoading) return;
    sendMessage(prompt);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <PaywallOverlay requiredPlan="pro" hasAccess={hasAccess("pro")} featureName="Diagnóstico IA">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <Cpu className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Diagnóstico por <span className="text-gradient-industrial">Inteligência Artificial</span>
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Descreva o problema, envie fotos do painel ou peças, 
              ou informe o código de erro para um diagnóstico preciso.
            </p>
          </div>

          {/* Quick Prompts */}
          {messages.length === 0 && (
            <div className="mb-8">
              <p className="text-sm text-muted-foreground mb-4 text-center">
                Selecione um tipo de problema ou descreva seu caso:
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
                      <Sparkles className="w-12 h-12 mb-4 text-primary/50" />
                      <p className="text-center font-medium mb-2">
                        Assistente de Diagnóstico
                      </p>
                      <p className="text-center text-sm max-w-md">
                        Descreva o problema, envie fotos do painel ou peças com defeito,
                        ou informe o código de erro para diagnóstico preciso.
                      </p>
                    </div>
                  ) : (
                    messages.map((msg, i) => (
                      <MessageBubble key={i} msg={msg} />
                    ))
                  )}
                  {isLoading && messages[messages.length - 1]?.role === "user" && (
                    <div className="flex gap-3 justify-start">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Loader2 className="w-4 h-4 text-primary animate-spin" />
                      </div>
                      <div className="bg-muted rounded-lg px-4 py-3">
                        <p className="text-sm text-muted-foreground">Analisando problema...</p>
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
              <div className="border-t border-border p-4 space-y-3">
                {/* OCR Scanner */}
                <OcrScanner onCodesFound={handleOcrCodes} disabled={isLoading} />

                <form onSubmit={handleSubmit} className="flex gap-2">
                  <div className="flex-1 space-y-2">
                    {/* Image upload area */}
                    <ImageUpload
                      images={pendingImages}
                      onImagesChange={setPendingImages}
                      disabled={isLoading}
                    />
                    <div className="relative">
                      <Textarea
                        value={isListening ? transcript || input : input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={isListening ? "Ouvindo... fale o problema" : "Descreva o problema, sintoma ou código de erro..."}
                        className={`min-h-[60px] max-h-[120px] resize-none pr-12 ${
                          isListening ? "ring-2 ring-destructive/50" : ""
                        }`}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSubmit(e);
                          }
                        }}
                        disabled={isLoading}
                      />
                      {isSupported && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                type="button"
                                variant={isListening ? "destructive" : "ghost"}
                                size="icon"
                                onClick={toggleListening}
                                className={`absolute right-2 bottom-2 h-9 w-9 ${
                                  isListening ? "animate-pulse" : ""
                                }`}
                                disabled={isLoading}
                              >
                                {isListening ? (
                                  <MicOff className="w-4 h-4" />
                                ) : (
                                  <Mic className="w-4 h-4" />
                                )}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              {isListening ? "Parar de ouvir" : "Falar problema"}
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button
                      type="submit"
                      size="icon"
                      disabled={(!input.trim() && pendingImages.length === 0) || isLoading}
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
                          title="Nova conversa"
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

          {/* Tips */}
          <div className="mt-6 p-4 rounded-lg bg-muted/50 border border-border">
            <p className="text-sm text-muted-foreground text-center">
              🔍 <strong>Scanner OCR!</strong> Aponte a câmera para o painel e leia códigos automaticamente. 
              📸 Envie fotos para diagnóstico visual. 
              💡 Informe marca, modelo e sintomas para resultados mais precisos.
            </p>
          </div>
        </div>
        </PaywallOverlay>
      </main>

      <Footer />
    </div>
  );
}
