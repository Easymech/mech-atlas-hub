import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useManualSearch } from "@/hooks/useManualSearch";
import {
  Send,
  Loader2,
  Bot,
  User,
  Trash2,
  BookOpen,
  Search,
  Eye,
  ExternalLink,
  Sparkles,
} from "lucide-react";

const quickPrompts = [
  {
    label: "Operação",
    prompt: "Preciso de manuais de operação",
  },
  {
    label: "Manutenção",
    prompt: "Buscar manuais de manutenção",
  },
  {
    label: "Caterpillar",
    prompt: "Manuais técnicos Caterpillar",
  },
  {
    label: "Motor",
    prompt: "Manuais de motor",
  },
  {
    label: "Reparo",
    prompt: "Manuais de reparo e serviço",
  },
];

export default function Manuais() {
  const [input, setInput] = useState("");
  const {
    messages,
    manuals,
    isLoading,
    isLoadingManuals,
    error,
    sendMessage,
    clearMessages,
    fetchInitialManuals,
  } = useManualSearch();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchInitialManuals();
  }, [fetchInitialManuals]);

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

  // Extract just the response text from AI message (remove JSON)
  const cleanMessage = (content: string) => {
    try {
      const jsonMatch = content.match(/\{[\s\S]*"search_keywords"[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.response) {
          return parsed.response;
        }
      }
    } catch {
      // Not JSON, return as is
    }
    return content.replace(/\{[\s\S]*"search_keywords"[\s\S]*\}/g, "").trim();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <BookOpen className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Manuais Técnicos
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Use a IA para encontrar manuais de operação, manutenção e reparo. 
              Descreva o que você precisa e receba sugestões personalizadas.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chat Section */}
            <div>
              <Card className="border-border bg-card/50 backdrop-blur">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    Busca Inteligente
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {/* Quick Prompts */}
                  {messages.length === 0 && (
                    <div className="px-4 pb-4">
                      <p className="text-xs text-muted-foreground mb-2">
                        Sugestões rápidas:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {quickPrompts.map((item) => (
                          <Button
                            key={item.label}
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuickPrompt(item.prompt)}
                            className="text-xs"
                            disabled={isLoading}
                          >
                            {item.label}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Messages */}
                  <ScrollArea className="h-[300px]" ref={scrollRef}>
                    <div className="p-4 space-y-4">
                      {messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-[200px] text-muted-foreground">
                          <Search className="w-10 h-10 mb-3 opacity-50" />
                          <p className="text-center text-sm">
                            Descreva o manual que você precisa.
                            <br />
                            Ex: "Manual de manutenção do motor Caterpillar C15"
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
                              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                                <Bot className="w-3.5 h-3.5 text-primary" />
                              </div>
                            )}
                            <div
                              className={`max-w-[85%] rounded-lg px-3 py-2 ${
                                msg.role === "user"
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-foreground"
                              }`}
                            >
                              <p className="whitespace-pre-wrap text-sm">
                                {msg.role === "assistant" ? cleanMessage(msg.content) : msg.content}
                              </p>
                            </div>
                            {msg.role === "user" && (
                              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-secondary flex items-center justify-center">
                                <User className="w-3.5 h-3.5 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                        ))
                      )}
                      {isLoading && messages[messages.length - 1]?.role === "user" && (
                        <div className="flex gap-3 justify-start">
                          <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                            <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
                          </div>
                          <div className="bg-muted rounded-lg px-3 py-2">
                            <p className="text-sm text-muted-foreground">Buscando...</p>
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
                        placeholder="Descreva o manual que você procura..."
                        className="min-h-[50px] max-h-[80px] resize-none text-sm"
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
                          className="h-9 w-9"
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
                            className="h-9 w-9"
                            title="Limpar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </form>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Manuals Grid */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  {messages.length > 0 ? "Manuais Encontrados" : "Manuais Populares"}
                </h2>
                {isLoadingManuals && (
                  <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                )}
              </div>

              {manuals.length === 0 && !isLoadingManuals ? (
                <Card className="border-border bg-card/50">
                  <CardContent className="py-12">
                    <div className="text-center text-muted-foreground">
                      <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-30" />
                      <p className="text-sm">
                        Nenhum manual encontrado.
                        <br />
                        Tente uma busca diferente.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {manuals.map((manual) => (
                    <Link
                      key={manual.id}
                      to={`/conteudo/${manual.id}`}
                      className="group"
                    >
                      <Card className="h-full border-border bg-card/50 hover:border-primary/50 hover:bg-muted/50 transition-colors">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                              <BookOpen className="w-5 h-5 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                                {manual.title}
                              </p>
                              <div className="flex items-center gap-2 mt-1 flex-wrap">
                                {manual.brand && (
                                  <Badge variant="secondary" className="text-xs">
                                    {manual.brand}
                                  </Badge>
                                )}
                                {manual.system && (
                                  <span className="text-xs text-muted-foreground">
                                    {manual.system}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground">
                                <Eye className="w-3 h-3" />
                                {manual.views?.toLocaleString() || 0}
                              </div>
                            </div>
                            <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary flex-shrink-0" />
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Tips */}
          <div className="mt-8 text-center">
            <p className="text-xs text-muted-foreground">
              💡 Dica: Mencione o tipo de manual (operação, manutenção, reparo), marca e modelo para resultados mais precisos.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
