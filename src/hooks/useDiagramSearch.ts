import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export type DiagramMessage = {
  role: "user" | "assistant";
  content: string;
};

export type Diagram = {
  id: string;
  title: string;
  description: string | null;
  brand: string | null;
  model: string | null;
  system: string | null;
  machine_type: string | null;
  image_url: string | null;
  file_url: string | null;
  views: number | null;
};

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/diagram-search`;

export function useDiagramSearch() {
  const [messages, setMessages] = useState<DiagramMessage[]>([]);
  const [diagrams, setDiagrams] = useState<Diagram[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDiagrams, setIsLoadingDiagrams] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInitialDiagrams = useCallback(async () => {
    setIsLoadingDiagrams(true);
    try {
      const { data, error } = await supabase
        .from("contents")
        .select("*")
        .eq("type", "diagram")
        .order("views", { ascending: false })
        .limit(12);

      if (error) throw error;
      setDiagrams(data as Diagram[]);
    } catch (err) {
      console.error("Error fetching diagrams:", err);
    } finally {
      setIsLoadingDiagrams(false);
    }
  }, []);

  const searchDiagrams = useCallback(async (keywords: {
    brand?: string | null;
    model?: string | null;
    system?: string | null;
    machine_type?: string | null;
    terms?: string[];
  }) => {
    setIsLoadingDiagrams(true);
    try {
      let query = supabase
        .from("contents")
        .select("*")
        .eq("type", "diagram");

      if (keywords.brand) {
        query = query.ilike("brand", `%${keywords.brand}%`);
      }
      if (keywords.model) {
        query = query.ilike("model", `%${keywords.model}%`);
      }
      if (keywords.system) {
        query = query.ilike("system", `%${keywords.system}%`);
      }
      if (keywords.machine_type) {
        query = query.ilike("machine_type", `%${keywords.machine_type}%`);
      }
      if (keywords.terms && keywords.terms.length > 0) {
        const termsFilter = keywords.terms.map(term => `title.ilike.%${term}%,description.ilike.%${term}%`).join(",");
        query = query.or(termsFilter);
      }

      const { data, error } = await query.order("views", { ascending: false }).limit(12);

      if (error) throw error;
      setDiagrams(data as Diagram[]);
    } catch (err) {
      console.error("Error searching diagrams:", err);
    } finally {
      setIsLoadingDiagrams(false);
    }
  }, []);

  const sendMessage = useCallback(async (input: string) => {
    const userMsg: DiagramMessage = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setError(null);

    let assistantContent = "";

    const upsertAssistant = (chunk: string) => {
      assistantContent += chunk;
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) =>
            i === prev.length - 1 ? { ...m, content: assistantContent } : m
          );
        }
        return [...prev, { role: "assistant", content: assistantContent }];
      });
    };

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: [...messages, userMsg] }),
      });

      if (!resp.ok) {
        const errorData = await resp.json().catch(() => ({}));
        throw new Error(errorData.error || "Erro ao processar busca");
      }

      if (!resp.body) {
        throw new Error("Stream não disponível");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let streamDone = false;

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") {
            streamDone = true;
            break;
          }

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) upsertAssistant(content);
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      // Flush remaining buffer
      if (textBuffer.trim()) {
        for (let raw of textBuffer.split("\n")) {
          if (!raw) continue;
          if (raw.endsWith("\r")) raw = raw.slice(0, -1);
          if (raw.startsWith(":") || raw.trim() === "") continue;
          if (!raw.startsWith("data: ")) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) upsertAssistant(content);
          } catch { /* ignore */ }
        }
      }

      // Try to extract search keywords from response
      try {
        const jsonMatch = assistantContent.match(/\{[\s\S]*"search_keywords"[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.search_keywords) {
            await searchDiagrams(parsed.search_keywords);
          }
        }
      } catch {
        // No valid JSON found, that's okay
      }
    } catch (err) {
      console.error("Diagram search error:", err);
      setError(err instanceof Error ? err.message : "Erro desconhecido");
    } finally {
      setIsLoading(false);
    }
  }, [messages, searchDiagrams]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    setError(null);
    fetchInitialDiagrams();
  }, [fetchInitialDiagrams]);

  return {
    messages,
    diagrams,
    isLoading,
    isLoadingDiagrams,
    error,
    sendMessage,
    clearMessages,
    fetchInitialDiagrams,
    searchDiagrams,
  };
}
