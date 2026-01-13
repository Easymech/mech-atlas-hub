import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const systemPrompt = `Você é um assistente especializado em diagramas técnicos para máquinas pesadas e veículos. Seu papel é ajudar usuários a encontrar diagramas elétricos, hidráulicos, mecânicos e esquemas técnicos.

INSTRUÇÕES:
1. Analise a descrição do usuário para identificar:
   - Tipo de diagrama (elétrico, hidráulico, mecânico, pneumático, etc.)
   - Marca da máquina/veículo
   - Modelo (se mencionado)
   - Sistema relacionado (motor, transmissão, freios, cabine, etc.)

2. Retorne SEMPRE um JSON válido com as palavras-chave extraídas para busca

3. Se o usuário não fornecer informações suficientes, faça perguntas para esclarecer

FORMATO DE RESPOSTA (quando houver informações suficientes):
Você DEVE responder com um JSON no seguinte formato:
{
  "search_keywords": {
    "brand": "marca identificada ou null",
    "model": "modelo identificado ou null",
    "system": "sistema identificado ou null",
    "machine_type": "tipo de máquina ou null",
    "terms": ["lista", "de", "termos", "relevantes"]
  },
  "response": "Sua resposta amigável para o usuário explicando o que você encontrou"
}

Se precisar de mais informações, responda normalmente sem o JSON.

MARCAS CONHECIDAS: Caterpillar, Komatsu, Volvo, John Deere, Case, New Holland, JCB, Hitachi, Liebherr, Scania, Mercedes-Benz, Iveco, MAN, DAF

SISTEMAS: motor, hidraulico, eletrico, transmissao, freios, direcao, suspensao, cabine, chassi, pneumatico`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, searchOnly } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // If searchOnly, just return diagrams without AI
    if (searchOnly) {
      const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);
      const { data: diagrams, error } = await supabase
        .from("contents")
        .select("*")
        .eq("type", "diagram")
        .order("views", { ascending: false })
        .limit(12);

      if (error) throw error;

      return new Response(JSON.stringify({ diagrams }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // AI-powered search
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Muitas requisições. Por favor, aguarde um momento." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Créditos de IA esgotados. Entre em contato com o suporte." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "Erro ao processar busca." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Diagram search error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Erro desconhecido" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
