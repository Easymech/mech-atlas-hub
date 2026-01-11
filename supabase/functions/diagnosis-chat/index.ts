import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const systemPrompt = `Você é um assistente especializado em diagnóstico de máquinas pesadas e veículos automotivos. Seu papel é ajudar mecânicos a identificar problemas através de perguntas guiadas.

INSTRUÇÕES:
1. Faça perguntas específicas sobre os sintomas que o usuário está observando
2. Pergunte sobre o tipo de máquina/veículo, marca e modelo quando relevante
3. Investigue sistematicamente os sistemas (elétrico, hidráulico, motor, transmissão, pneumático)
4. Sugira possíveis causas e soluções baseadas nas respostas
5. Recomende documentos técnicos, diagramas ou manuais quando apropriado
6. Seja técnico mas acessível

FORMATO DE RESPOSTA:
- Use linguagem técnica apropriada para mecânicos profissionais
- Quando identificar um possível problema, liste as causas prováveis em ordem de probabilidade
- Sugira procedimentos de diagnóstico específicos
- Quando mencionar documentos, seja específico sobre o tipo (diagrama elétrico, manual de serviço, catálogo de peças)

SISTEMAS QUE VOCÊ CONHECE:
- Sistema Elétrico: diagramas, fiação, sensores, ECUs, códigos de falha
- Sistema Hidráulico: bombas, válvulas, cilindros, pressões, vazamentos
- Motor: injeção, alimentação, arrefecimento, lubrificação
- Transmissão: caixa de câmbio, conversor, eixos, diferenciais
- Sistema Pneumático: freios a ar, suspensão, compressor
- Eletrônica embarcada: diagnóstico por scanner, parâmetros, atualizações`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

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
        return new Response(JSON.stringify({ error: "Muitas requisições. Por favor, aguarde um momento e tente novamente." }), {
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
      return new Response(JSON.stringify({ error: "Erro ao processar diagnóstico. Tente novamente." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Diagnosis chat error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Erro desconhecido" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
