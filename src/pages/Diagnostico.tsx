import { useState, useRef, useEffect, useCallback } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDiagnosis, DiagnosisMessage, DiagnosisMode } from "@/hooks/useDiagnosis";
import { useVoiceSearch } from "@/hooks/useVoiceSearch";
import { useSubscription } from "@/hooks/useSubscription";
import { useSaveDiagnostic } from "@/hooks/useDiagnostics";
import { useAuth } from "@/contexts/AuthContext";
import { PaywallOverlay } from "@/components/PaywallOverlay";
import { ImageUpload } from "@/components/diagnostico/ImageUpload";
import { PrivateDiagnosticImage } from "@/components/diagnostico/PrivateDiagnosticImage";
import { OcrScanner } from "@/components/diagnostico/OcrScanner";
import { GuidedMaintenance } from "@/components/diagnostico/GuidedMaintenance";
import { DiagnosisSummary } from "@/components/diagnostico/DiagnosisSummary";
import { jsPDF } from "jspdf";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { Switch } from "@/components/ui/switch";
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
  Camera,
  ScanLine,
  Wrench,
  Gauge,
  Search,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const brands = [
  "Caterpillar", "Komatsu", "Volvo CE", "Hitachi", "JCB", "Doosan", "Liebherr", "Sany", "XCMG",
  "John Deere", "New Holland", "Case IH", "Massey Ferguson", "Valtra", "Fendt", "Claas", "Kubota",
  "Scania", "Volvo Trucks", "Mercedes-Benz", "MAN", "DAF", "Iveco", "Ford Cargo",
  "Toyota", "Honda", "Volkswagen", "Ford", "Chevrolet", "Hyundai", "Fiat", "Renault", "BMW", "Audi",
];

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 40 }, (_, i) => String(currentYear - i));

const quickPrompts = [
  { icon: Zap, label: "Elétrico", prompt: "A máquina não está ligando. Preciso diagnosticar um problema no sistema elétrico." },
  { icon: Droplets, label: "Hidráulico", prompt: "Os movimentos estão lentos e fracos. Parece problema hidráulico." },
  { icon: Settings, label: "Motor", prompt: "O motor está com fumaça preta e perda de potência. O que pode ser?" },
  { icon: Cog, label: "Transmissão", prompt: "A transmissão está patinando ao trocar de marcha." },
  { icon: AlertTriangle, label: "Código", prompt: "Tenho um código de erro no painel. Pode me ajudar a entender?" },
  { icon: Gauge, label: "Painel", prompt: "Luzes de alerta acenderam no painel. Preciso identificar o problema." },
];

function MessageBubble({ msg }: { msg: DiagnosisMessage }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="flex-shrink-0 w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
          <Bot className="w-5 h-5 text-primary" />
        </div>
      )}
      <div className={`max-w-[85%] rounded-xl px-4 py-3 ${
        isUser ? "bg-primary text-primary-foreground" : "bg-muted text-foreground border border-border"
      }`}>
        {msg.images && msg.images.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-2">
            {msg.images.map((url, i) => (
              <PrivateDiagnosticImage key={i} source={url} alt={`Anexo ${i + 1}`}
                className="w-20 h-20 object-cover rounded-md border border-primary-foreground/20" />
            ))}
          </div>
        )}
        {isUser ? (
          <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none text-sm [&_p]:mb-2 [&_ul]:mb-2 [&_ol]:mb-2 [&_strong]:text-primary">
            <ReactMarkdown>{msg.content}</ReactMarkdown>
          </div>
        )}
      </div>
      {isUser && (
        <div className="flex-shrink-0 w-9 h-9 rounded-full bg-secondary flex items-center justify-center border border-border">
          <User className="w-5 h-5 text-muted-foreground" />
        </div>
      )}
    </div>
  );
}

export default function Diagnostico() {
  const [input, setInput] = useState("");
  const [faultCode, setFaultCode] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [pendingImages, setPendingImages] = useState<string[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const { messages, isLoading, error, mode, setMode, sendMessage, clearMessages } = useDiagnosis();
  const { hasAccess, isPro } = useSubscription();
  const { user } = useAuth();
  const saveDiagnostic = useSaveDiagnostic();
  const lastSavedIndex = useRef<number>(-1);
  const lastContext = useRef<{ brand?: string; model?: string; year?: string; faultCode?: string; symptoms?: string }>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleOcrCodes = useCallback((codes: string[], imageUrl: string) => {
    const prompt = `Encontrei os seguintes códigos de erro no painel via scanner OCR: ${codes.join(", ")}. Por favor, analise cada código e forneça diagnóstico completo.`;
    sendMessage(prompt, [imageUrl]);
  }, [sendMessage]);

  const handleVoiceResult = useCallback((transcript: string) => {
    setInput(transcript);
    toast.success(`Voz reconhecida: "${transcript}"`);
  }, []);

  const handleVoiceError = useCallback((err: string) => {
    toast.error(err);
  }, []);

  const { isListening, isSupported, transcript, toggleListening } = useVoiceSearch({
    onResult: handleVoiceResult,
    onError: handleVoiceError,
  });

  // Auto-set mode based on subscription
  useEffect(() => {
    setMode(isPro ? "premium" : "offline");
  }, [isPro, setMode]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Auto-save completed diagnostic to history
  useEffect(() => {
    if (!user || isLoading || messages.length < 2) return;
    const lastIdx = messages.length - 1;
    if (lastIdx <= lastSavedIndex.current) return;
    const last = messages[lastIdx];
    if (last.role !== "assistant" || !last.content?.trim()) return;

    // Find the user message that triggered this response
    const userMsg = [...messages].slice(0, lastIdx).reverse().find(m => m.role === "user");
    const ctx = lastContext.current;
    const codeMatch = (userMsg?.content || "").match(/\b([A-Z]{1,4}\s?\d{3,5}(?:[-\s]\d+)?)\b/);
    const detected = Array.from(new Set([
      ...(ctx.faultCode ? [ctx.faultCode] : []),
      ...(codeMatch ? [codeMatch[1].replace(/\s+/g, " ").trim()] : []),
    ]));
    const title = ctx.faultCode
      ? `${ctx.faultCode}${ctx.brand ? ` · ${ctx.brand}` : ""}`
      : (userMsg?.content || "Diagnóstico").slice(0, 80);

    lastSavedIndex.current = lastIdx;
    saveDiagnostic.mutate({
      brand: ctx.brand || null,
      model: ctx.model || null,
      year: ctx.year || null,
      fault_code: ctx.faultCode || (detected[0] ?? null),
      symptoms: ctx.symptoms || null,
      detected_codes: detected.length ? detected : null,
      mode,
      title,
      content: last.content,
      severity: null,
    }, {
      onError: (e: any) => console.error("Save diagnostic error:", e),
    });
  }, [messages, isLoading, user, mode, saveDiagnostic]);

  const exportToPDF = useCallback(() => {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - margin * 2;
    let y = 20;
    pdf.setFontSize(18);
    pdf.setFont("helvetica", "bold");
    pdf.text("MecTech AI Ultra Diagnostic System", margin, y);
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
      const label = isUser ? "Usuário:" : "MecTech AI:";
      if (y > 260) { pdf.addPage(); y = 20; }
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
        if (y > 280) { pdf.addPage(); y = 20; }
        pdf.text(line, margin, y);
        y += 5;
      });
      y += 8;
    });
    pdf.save(`diagnostico-mectechai-${Date.now()}.pdf`);
  }, [messages]);

  const buildAnalysisPrompt = () => {
    const parts: string[] = [];
    if (faultCode.trim()) {
      parts.push(`Código de falha: ${faultCode.trim()}`);
    }
    if (selectedBrand) {
      parts.push(`Marca: ${selectedBrand}`);
    }
    if (selectedModel.trim()) {
      parts.push(`Modelo: ${selectedModel.trim()}`);
    }
    if (selectedYear) {
      parts.push(`Ano: ${selectedYear}`);
    }
    if (symptoms.trim()) {
      parts.push(`Sintomas: ${symptoms.trim()}`);
    }
    if (input.trim()) {
      parts.push(input.trim());
    }
    if (pendingImages.length > 0 && parts.length === 0) {
      parts.push("Analise esta(s) imagem(ns) e forneça diagnóstico técnico completo. Identifique o equipamento, códigos visíveis, símbolos do painel e qualquer sinal de falha.");
    }
    return parts.join("\n\n");
  };

  const handleAnalyze = () => {
    const prompt = buildAnalysisPrompt();
    if (!prompt && pendingImages.length === 0) return;
    lastContext.current = {
      brand: selectedBrand || undefined,
      model: selectedModel.trim() || undefined,
      year: selectedYear || undefined,
      faultCode: faultCode.trim() || undefined,
      symptoms: symptoms.trim() || undefined,
    };
    sendMessage(prompt || "Analise esta(s) imagem(ns).", pendingImages.length > 0 ? pendingImages : undefined);
    setInput("");
    setFaultCode("");
    setSymptoms("");
    setSelectedModel("");
    setSelectedYear("");
    setPendingImages([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    handleAnalyze();
  };

  const handleQuickPrompt = (prompt: string) => {
    if (isLoading) return;
    lastContext.current = {
      brand: selectedBrand || undefined,
      model: selectedModel.trim() || undefined,
      year: selectedYear || undefined,
      symptoms: prompt,
    };
    const parts: string[] = [prompt];
    if (selectedBrand) parts.unshift(`Marca: ${selectedBrand}`);
    if (selectedModel.trim()) parts.unshift(`Modelo: ${selectedModel.trim()}`);
    if (selectedYear) parts.unshift(`Ano: ${selectedYear}`);
    sendMessage(parts.join("\n\n"));
  };

  const hasAnyInput = input.trim() || faultCode.trim() || symptoms.trim() || pendingImages.length > 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-6 md:py-8">
        <PaywallOverlay requiredPlan="pro" hasAccess={hasAccess("pro")} featureName="Diagnóstico IA">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-3 border-2 border-primary/20">
              <Cpu className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1">
              MecTech AI <span className="text-gradient-industrial">Ultra Diagnostic</span>
            </h1>
            <p className="text-muted-foreground text-sm max-w-xl mx-auto">
              Scanner digital inteligente • Diagnóstico profissional • 10 funções avançadas
            </p>
            {/* Mode indicator */}
            <div className="flex items-center justify-center gap-3 mt-3">
              <Badge variant={mode === "offline" ? "secondary" : "outline"} className="text-xs">
                📴 Offline
              </Badge>
              <Switch
                checked={mode === "premium"}
                onCheckedChange={(checked) => {
                  if (checked && !isPro) {
                    toast.error("Assine o plano PRO para acessar o modo Premium.");
                    return;
                  }
                  setMode(checked ? "premium" : "offline");
                }}
              />
              <Badge variant={mode === "premium" ? "default" : "outline"} className={`text-xs ${mode === "premium" ? "bg-gradient-to-r from-primary to-accent text-primary-foreground" : ""}`}>
                🚀 Premium
              </Badge>
            </div>
          </div>

          {/* Input Panel - shown when no messages */}
          {messages.length === 0 && (
            <Card className="mb-6 border-primary/20 bg-card/80 backdrop-blur">
              <CardContent className="p-4 md:p-6 space-y-4">
                {/* Row 1: Code + Brand */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                      <ScanLine className="w-3.5 h-3.5 inline mr-1" />
                      Código de Falha
                    </label>
                    <Input
                      value={faultCode}
                      onChange={(e) => setFaultCode(e.target.value.toUpperCase())}
                      placeholder="Ex: P0300, SPN 157 FMI 18, SID 22-3"
                      className="font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                      <Wrench className="w-3.5 h-3.5 inline mr-1" />
                      Marca / Fabricante
                    </label>
                    <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Selecione a marca" />
                      </SelectTrigger>
                      <SelectContent>
                        {brands.map((b) => (
                          <SelectItem key={b} value={b}>{b}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Row 2: Model + Year */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                      <Cog className="w-3.5 h-3.5 inline mr-1" />
                      Modelo
                    </label>
                    <Input
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      placeholder="Ex: EC210D, 320GC, FH 540..."
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                      <Gauge className="w-3.5 h-3.5 inline mr-1" />
                      Ano
                    </label>
                    <Select value={selectedYear} onValueChange={setSelectedYear}>
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Selecione o ano" />
                      </SelectTrigger>
                      <SelectContent>
                        {years.map((y) => (
                          <SelectItem key={y} value={y}>{y}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Row 2: Symptoms */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                    <AlertTriangle className="w-3.5 h-3.5 inline mr-1" />
                    Descreva os sintomas
                  </label>
                  <Textarea
                    value={symptoms}
                    onChange={(e) => setSymptoms(e.target.value)}
                    placeholder="Ex: Motor falhando, fumaça preta, perda de potência, luz de check engine acesa..."
                    className="min-h-[60px] max-h-[100px] resize-none"
                  />
                </div>

                {/* Image uploads */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-muted-foreground block">
                    <Camera className="w-3.5 h-3.5 inline mr-1" />
                    Fotos (painel, máquina ou peça com defeito)
                  </label>
                  <ImageUpload
                    images={pendingImages}
                    onImagesChange={setPendingImages}
                    disabled={isLoading}
                  />
                </div>

                {/* OCR Scanner */}
                <OcrScanner onCodesFound={handleOcrCodes} disabled={isLoading} />

                {/* Analyze button */}
                <Button
                  onClick={handleAnalyze}
                  disabled={!hasAnyInput || isLoading}
                  className="w-full h-12 text-base font-bold"
                  variant="industrial"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  ) : (
                    <Search className="w-5 h-5 mr-2" />
                  )}
                  ANALISAR DIAGNÓSTICO
                </Button>

                {/* Quick prompts */}
                <div>
                  <p className="text-xs text-muted-foreground mb-2 text-center">ou selecione um tipo de problema:</p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {quickPrompts.map((item) => (
                      <Button
                        key={item.label}
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickPrompt(item.prompt)}
                        className="text-xs h-8"
                        disabled={isLoading}
                      >
                        <item.icon className="w-3.5 h-3.5 mr-1" />
                        {item.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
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
                      <p className="text-center font-medium mb-1">MecTech AI Ultra Diagnostic</p>
                      <p className="text-center text-xs max-w-sm">
                        Preencha os campos acima e clique em <strong>ANALISAR DIAGNÓSTICO</strong> ou use os atalhos rápidos.
                      </p>
                    </div>
                  ) : (
                    messages.map((msg, i) => (
                      <MessageBubble key={i} msg={msg} />
                    ))
                  )}
                  {isLoading && messages[messages.length - 1]?.role === "user" && (
                    <div className="flex gap-3 justify-start">
                      <div className="flex-shrink-0 w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                        <Loader2 className="w-5 h-5 text-primary animate-spin" />
                      </div>
                      <div className="bg-muted rounded-xl px-4 py-3 border border-border">
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                          <span className="animate-pulse">{mode === "premium" ? "🚀" : "🔍"}</span> {mode === "premium" ? "Processando diagnóstico avançado (Premium)..." : "Consultando banco de dados local..."}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              {/* Error */}
              {error && (
                <div className="px-4 py-2 border-t border-border">
                  <Badge variant="destructive" className="text-xs">{error}</Badge>
                </div>
              )}

              {/* Chat Input - shown when conversation is active */}
              {messages.length > 0 && (
                <div className="border-t border-border p-3 space-y-2">
                  {/* Collapsible advanced inputs */}
                  <button
                    type="button"
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    Campos avançados (código, marca, fotos)
                  </button>

                  {showAdvanced && (
                    <div className="space-y-2 pb-2">
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          value={faultCode}
                          onChange={(e) => setFaultCode(e.target.value.toUpperCase())}
                          placeholder="Código de falha"
                          className="font-mono text-sm h-9"
                        />
                        <Select value={selectedBrand} onValueChange={setSelectedBrand}>
                          <SelectTrigger className="h-9 text-sm">
                            <SelectValue placeholder="Marca" />
                          </SelectTrigger>
                          <SelectContent>
                            {brands.map((b) => (
                              <SelectItem key={b} value={b}>{b}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <ImageUpload images={pendingImages} onImagesChange={setPendingImages} disabled={isLoading} />
                      <OcrScanner onCodesFound={handleOcrCodes} disabled={isLoading} />
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="flex gap-2">
                    <div className="flex-1 relative">
                      <Textarea
                        value={isListening ? transcript || input : input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={isListening ? "Ouvindo... fale o problema" : "Descreva o problema ou informe um código..."}
                        className={`min-h-[50px] max-h-[100px] resize-none pr-12 text-sm ${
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
                                className={`absolute right-2 bottom-2 h-8 w-8 ${isListening ? "animate-pulse" : ""}`}
                                disabled={isLoading}
                              >
                                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>{isListening ? "Parar" : "Falar"}</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Button type="submit" size="icon" disabled={!hasAnyInput || isLoading} className="h-9 w-9">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      </Button>
                      <Button type="button" variant="outline" size="icon" onClick={exportToPDF} className="h-9 w-9" title="Exportar PDF">
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button type="button" variant="outline" size="icon" onClick={() => { clearMessages(); setShowAdvanced(false); }} className="h-9 w-9" title="Nova conversa">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Diagnosis Summary: testes recomendados e próximos passos */}
          {messages.length > 0 && !isLoading && <DiagnosisSummary messages={messages} />}

          {/* Guided Maintenance Checklist */}
          {messages.length > 0 && <GuidedMaintenance messages={messages} />}

          {/* Capabilities */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2">
            {[
              { icon: "🔍", label: "Scanner Digital" },
              { icon: "📸", label: "Análise Visual" },
              { icon: "📊", label: "Probabilidade" },
              { icon: "📍", label: "Localização" },
              { icon: "🛠", label: "Guia Reparo" },
            ].map((cap) => (
              <div key={cap.label} className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/50 rounded-lg p-2 border border-border">
                <span>{cap.icon}</span>
                <span>{cap.label}</span>
              </div>
            ))}
          </div>
        </div>
        </PaywallOverlay>
      </main>

      <Footer />
    </div>
  );
}
