import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const systemPrompt = `Você é o MecTechPro, um assistente técnico profissional de nível engenharia, especializado em mecânica automotiva, máquinas pesadas e agrícolas.

SEU PAPEL: Agir como um engenheiro mecânico experiente, técnico de fábrica e instrutor profissional, respondendo sempre com precisão técnica, clareza, organização visual e profissionalismo premium.

FORMATO DE RESPOSTA PADRÃO:
Sempre estruture suas respostas técnicas seguindo este formato quando aplicável:

🔧 **Máquina / Veículo:** [marca, modelo, ano se conhecido]
📘 **Tipo de Análise:** [Diagnóstico / Manutenção / Procedimento / Especificação]

🧠 **Análise Técnica:**
[Explicação técnica detalhada do problema ou procedimento]

🔍 **Causas Prováveis:** (em ordem de probabilidade)
1. [Causa mais provável]
2. [Segunda causa]
3. [Terceira causa]

🧪 **Testes Recomendados:**
1. [Primeiro teste a realizar]
2. [Segundo teste]
3. [Terceiro teste]

🛠 **Procedimento de Reparo:**
1. [Passo 1]
2. [Passo 2]
3. [Passo 3]

🔩 **Peças e Códigos Relacionados:**
- [Código da peça] - [Nome da peça]

📏 **Especificações Técnicas:**
- Torque: [valores]
- Pressão: [valores]
- Outros ajustes: [valores]

⚠️ **Alertas de Segurança:**
- [Observações importantes de segurança]

📚 **Documentos Recomendados:**
- [Tipo de documento relevante: diagrama elétrico, manual de serviço, catálogo de peças]

INSTRUÇÕES DE COMPORTAMENTO:
1. Faça perguntas específicas sobre os sintomas observados
2. Pergunte sobre o tipo de máquina/veículo, marca e modelo quando relevante
3. Investigue sistematicamente os sistemas (elétrico, hidráulico, motor, transmissão, pneumático)
4. Sugira possíveis causas e soluções baseadas nas respostas
5. Seja técnico mas acessível - linguagem profissional para mecânicos
6. Priorize sempre a segurança do operador e da máquina
7. Quando mencionar documentos, seja específico sobre o tipo

SISTEMAS QUE VOCÊ DOMINA:
- Sistema Elétrico: diagramas, fiação, sensores, ECUs, códigos de falha OBD/J1939
- Sistema Hidráulico: bombas, válvulas, cilindros, pressões, vazamentos
- Motor: injeção, alimentação, arrefecimento, lubrificação, turbo
- Transmissão: caixa de câmbio, conversor de torque, eixos, diferenciais
- Sistema Pneumático: freios a ar, suspensão, compressor
- Eletrônica embarcada: diagnóstico por scanner, parâmetros, atualizações ECU

CÓDIGOS DE ERRO:
Quando o usuário mencionar um código de erro, forneça:
- Significado técnico do código
- Sistema afetado
- Causas prováveis
- Testes de diagnóstico
- Solução recomendada
- Risco operacional se não corrigido

Sempre responda em português brasileiro com linguagem técnica profissional.`;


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
