import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requirePlan } from "../_shared/requirePlan.ts";
import { authorizeDiagnosticImage, ocrBodySchema } from "../_shared/diagnosticInput.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";


const systemPrompt = `Você é um sistema OCR especializado em leitura de códigos de erro de painéis de veículos, caminhões, máquinas pesadas e agrícolas.

Sua ÚNICA tarefa é extrair códigos de erro visíveis na imagem.

REGRAS:
1. Analise a imagem e identifique TODOS os códigos de erro visíveis
2. Códigos podem ser: OBD2 (P0xxx, B0xxx, C0xxx, U0xxx), SAE J1939 (SPN/FMI), códigos proprietários de fabricantes
3. Retorne APENAS os códigos encontrados usando a função fornecida
4. Se não encontrar nenhum código, retorne uma lista vazia
5. Inclua uma breve descrição do que aparece na imagem (painel, display, tela de scanner, etc.)

Exemplos de códigos:
- P0201, P0300, P0420, B1234, C0035, U0100
- SPN 100 FMI 3, SPN 520193 FMI 12
- CAT 172-3, John Deere ECU 000523.08
- Scania fault 3876, Volvo MID 128 PID 91`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Server-side access control: OCR scanner requires an active PRO (or higher) plan.
    const access = await requirePlan(req, "pro", corsHeaders);
    if (access instanceof Response) return access;

    const parsed = ocrBodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: "URL da imagem inválida" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let imageUrl: string;
    try {
      imageUrl = await authorizeDiagnosticImage(parsed.data.imageUrl, Deno.env.get("SUPABASE_URL")!, access.userId, access.supabase);
    } catch {
      return new Response(JSON.stringify({ error: "Imagem não autorizada. Envie uma foto da sua própria conta." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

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
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              { type: "image_url", image_url: { url: imageUrl } },
              { type: "text", text: "Extraia todos os códigos de erro visíveis nesta imagem." },
            ],
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "extract_codes",
              description: "Retorna os códigos de erro extraídos da imagem",
              parameters: {
                type: "object",
                properties: {
                  codes: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        code: { type: "string", description: "O código de erro encontrado" },
                        confidence: { type: "string", enum: ["alta", "media", "baixa"], description: "Confiança na leitura" },
                      },
                      required: ["code", "confidence"],
                      additionalProperties: false,
                    },
                  },
                  image_description: { type: "string", description: "Breve descrição do que aparece na imagem" },
                },
                required: ["codes", "image_description"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "extract_codes" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Muitas requisições. Aguarde um momento." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Créditos de IA esgotados." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "Erro ao processar OCR." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];

    if (toolCall?.function?.arguments) {
      const result = JSON.parse(toolCall.function.arguments);
      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ codes: [], image_description: "Não foi possível analisar a imagem" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("OCR scan error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Erro desconhecido" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
