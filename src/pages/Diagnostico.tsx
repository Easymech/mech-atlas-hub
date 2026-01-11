import { useState, useRef, useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDiagnosis } from "@/hooks/useDiagnosis";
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

export default function Diagnostico() {
  const [input, setInput] = useState("");
  const { messages, isLoading, error, sendMessage, clearMessages } = useDiagnosis();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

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
                    )}
                  </div>
                </form>
              </div>
            </CardContent>
          </Card>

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
