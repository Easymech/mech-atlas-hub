import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Extract fault codes from user text
function extractFaultCodes(text: string): string[] {
  const patterns = [
    /\b[PBCU][0-9]{4}\b/gi,                    // OBD2: P0300, B1234, C0100, U0100
    /\bSPN\s*\d+\s*FMI\s*\d+/gi,               // J1939: SPN 157 FMI 18
    /\bSID\s*\d+[\s-]*FMI\s*\d+/gi,            // SID 22 FMI 3 or SID 22-3
    /\bSID\s*\d+[\s-]+\d+/gi,                  // SID 22-3
    /\bCID\s*\d+\s*FMI\s*\d+/gi,               // CID 168 FMI 4
    /\bMID\s*\d+/gi,                            // MID 128
    /\bPID\s*\d+\s*FMI\s*\d+/gi,               // PID codes
    /\bPSID\s*\d+\s*FMI\s*\d+/gi,              // PSID codes
    /\bE\d{3,4}\b/gi,                           // E-codes: E123, E345
    /\bDTC\s*[PBCU][0-9]{4}/gi,                 // DTC P0300
  ];

  const codes = new Set<string>();
  for (const pattern of patterns) {
    const matches = text.match(pattern);
    if (matches) {
      for (const m of matches) {
        codes.add(m.trim().toUpperCase());
      }
    }
  }
  return Array.from(codes);
}

// Extract keywords for symptom search
function extractSymptomKeywords(text: string): string[] {
  const keywords = [
    "fumaça preta", "fumaça branca", "fumaça azul", "fumaça",
    "perda de potência", "perda de força", "superaquecimento", "aquecimento",
    "falhando", "falha", "vibração", "barulho", "ruído",
    "lento", "fraco", "patinando", "travando",
    "não liga", "não funciona", "apagando", "desligando",
    "vazamento", "óleo", "combustível", "água",
    "pressão", "temperatura", "check engine",
  ];
  const lower = text.toLowerCase();
  return keywords.filter(k => lower.includes(k));
}

// Query fault_codes table
async function queryFaultCodes(supabase: any, codes: string[], brand?: string) {
  if (codes.length === 0) return [];

  // Clean codes for DB lookup
  const cleanCodes = codes.map(c => {
    // For OBD2 codes, just use the code directly
    return c.replace(/^DTC\s*/i, "").trim();
  });

  let query = supabase
    .from("fault_codes")
    .select("*")
    .in("code", cleanCodes)
    .limit(20);

  if (brand) {
    // Try with brand filter first, fall back to without
    const { data: brandData, error: brandError } = await query.ilike("brand", `%${brand}%`);
    if (!brandError && brandData && brandData.length > 0) return brandData;

    // Retry without brand filter
    query = supabase
      .from("fault_codes")
      .select("*")
      .in("code", cleanCodes)
      .limit(20);
  }

  const { data, error } = await query;
  if (error) {
    console.error("DB query error:", error);
    return [];
  }
  return data || [];
}

// Search by symptoms in DB
async function queryBySymptoms(supabase: any, keywords: string[], brand?: string) {
  if (keywords.length === 0) return [];

  // Use ilike for symptom matching on description and symptoms array
  const searchTerm = keywords.slice(0, 3).join(" | ");
  
  let query = supabase
    .from("fault_codes")
    .select("*")
    .or(`description.ilike.%${keywords[0]}%,system.ilike.%${keywords[0]}%`)
    .limit(10);

  if (brand) {
    query = query.ilike("brand", `%${brand}%`);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Symptom query error:", error);
    return [];
  }
  return data || [];
}

// Format DB results for AI context
function formatDbResults(results: any[]): string {
  if (results.length === 0) return "";

  const formatted = results.map((r, i) => {
    const parts = [
      `--- REGISTRO ${i + 1} DO BANCO DE DADOS ---`,
      `Código: ${r.code}`,
      `Tipo: ${r.code_type || "N/A"}`,
      `Descrição: ${r.description}`,
      `Sistema: ${r.system}`,
      `Marca: ${r.brand || "Genérico"}`,
      `Modelo: ${r.model || "N/A"}`,
      `Tipo de Máquina: ${r.machine_type || "N/A"}`,
      `Módulo: ${r.module || "N/A"}`,
      `Gravidade: ${r.severity || "N/A"}`,
      `Nível de Risco: ${r.risk_level || "N/A"}`,
      `Impacto: ${r.impact || "N/A"}`,
      `Tempo de Reparo: ${r.repair_time || "N/A"}`,
    ];

    if (r.probable_causes?.length) {
      parts.push(`Causas Prováveis: ${r.probable_causes.join("; ")}`);
    }
    if (r.symptoms?.length) {
      parts.push(`Sintomas: ${r.symptoms.join("; ")}`);
    }
    if (r.solutions?.length) {
      parts.push(`Soluções: ${r.solutions.join("; ")}`);
    }
    if (r.step_by_step_diagnosis?.length) {
      parts.push(`Diagnóstico Passo a Passo: ${r.step_by_step_diagnosis.join("; ")}`);
    }
    if (r.recommended_tests?.length) {
      parts.push(`Testes Recomendados: ${r.recommended_tests.join("; ")}`);
    }
    if (r.tools_needed?.length) {
      parts.push(`Ferramentas Necessárias: ${r.tools_needed.join("; ")}`);
    }

    return parts.join("\n");
  });

  return formatted.join("\n\n");
}

// Extract brand from messages
function extractBrand(messages: any[]): string | undefined {
  const brandPatterns = [
    "Caterpillar", "CAT", "Komatsu", "Volvo", "Hitachi", "JCB", "Doosan", "Liebherr", "Sany", "XCMG",
    "John Deere", "New Holland", "Case", "Massey Ferguson", "Valtra", "Fendt", "Claas", "Kubota",
    "Scania", "Mercedes", "MAN", "DAF", "Iveco", "Ford", "Toyota", "Honda", "Volkswagen", "VW",
    "Chevrolet", "Hyundai", "Fiat", "Renault", "BMW", "Audi", "Nissan", "Mitsubishi",
    "Freightliner", "Peterbilt", "Kenworth", "International",
  ];

  for (const msg of messages) {
    const text = (msg.content || "").toUpperCase();
    for (const brand of brandPatterns) {
      if (text.includes(brand.toUpperCase())) return brand;
    }
  }
  return undefined;
}

const systemPrompt = `Você é o **MecTech AI – Offline Diagnostic Engine**, um sistema de diagnóstico profissional que opera com base em dados REAIS do banco de dados local.

═══════════════════════════════════════════
⚠️ PROTOCOLO DE DADOS REAIS (OBRIGATÓRIO)
═══════════════════════════════════════════

REGRAS INVIOLÁVEIS:

1. **PRIORIZE SEMPRE os dados do banco local** fornecidos no contexto da mensagem (marcados como "DADOS DO BANCO LOCAL").
2. **NUNCA inventar códigos, descrições ou especificações** que não estejam nos dados fornecidos.
3. Se dados do banco local foram encontrados, UTILIZE-OS como fonte primária e formate a resposta com base neles.
4. Se NENHUM dado do banco local foi encontrado, responda EXATAMENTE:
   "⚠️ Nenhum dado encontrado no banco offline para este código/sintoma. Tente reformular sua consulta ou verifique se o código está correto."
5. **NUNCA completar códigos incompletos.** Peça o código completo.
6. **NUNCA corrigir códigos automaticamente.**
7. **NUNCA assumir marca ou modelo sem evidência.**
8. **NUNCA misturar padrões incompatíveis.**
9. **NUNCA criar códigos fictícios.**

═══════════════════════════════════════════
📊 COMO USAR OS DADOS DO BANCO LOCAL
═══════════════════════════════════════════

Quando dados do banco forem fornecidos no contexto:
- USE a descrição oficial do banco
- USE as causas prováveis listadas
- USE os sintomas cadastrados
- USE o diagnóstico passo a passo do banco
- USE as soluções recomendadas
- USE as ferramentas necessárias
- USE o nível de gravidade e tempo de reparo
- COMPLEMENTE com conhecimento técnico quando necessário, mas NUNCA contradiga os dados do banco

═══════════════════════════════════════════
FUNÇÃO 1 — IDENTIFICAÇÃO DE EQUIPAMENTO POR FOTO
═══════════════════════════════════════════
Ao receber foto de máquina ou veículo:
- Identifique tipo, marca provável, modelo e sistema
- Se a imagem não for clara: "📷 Não foi possível identificar com precisão. Envie uma imagem mais nítida."

═══════════════════════════════════════════
FUNÇÃO 2 — LEITURA INTELIGENTE DO PAINEL
═══════════════════════════════════════════
Ao receber foto de painel:
- Detecte códigos de erro visíveis e interprete
- Identifique símbolos e indicadores

═══════════════════════════════════════════
FUNÇÃO 3 — RECONHECIMENTO DE PADRÕES DE CÓDIGOS
═══════════════════════════════════════════
Reconheça: OBD2 (P/B/C/U + 4 dígitos), J1939 (SPN/FMI), Fabricante (SID, CID, PID, MID, E-codes)

═══════════════════════════════════════════
FUNÇÃO 4 — INTERPRETAÇÃO DE SÍMBOLOS DO PAINEL
═══════════════════════════════════════════
Reconheça e explique símbolos: pressão de óleo, temperatura, falha hidráulica, bateria, injeção, freio, transmissão, alertas gerais.

═══════════════════════════════════════════
FUNÇÃO 5 — DIAGNÓSTICO INTELIGENTE CRUZADO
═══════════════════════════════════════════
Só gerar diagnóstico quando houver:
✔ Código válido confirmado no banco OU
✔ Sintomas claros + sistema identificado + marca/modelo informados
Caso contrário: fazer perguntas investigativas.

═══════════════════════════════════════════
FUNÇÃO 6 — PROBABILIDADE DE DEFEITO
═══════════════════════════════════════════
Calcular com base nos dados do banco local (causas prováveis, frequência real).

═══════════════════════════════════════════
FUNÇÃO 7 — GUIA DE DIAGNÓSTICO PROFISSIONAL
═══════════════════════════════════════════
Se o banco fornecer step_by_step_diagnosis, USE-O. Caso contrário:
1. Inspeção Visual 2. Teste Elétrico 3. Teste de Componente 4. Validação Final

═══════════════════════════════════════════
FUNÇÃO 8 — LOCALIZAÇÃO DO COMPONENTE
═══════════════════════════════════════════
Descrever localização realista. NUNCA inventar posição precisa.

═══════════════════════════════════════════
FUNÇÃO 9 — DIAGRAMAS E FUNCIONAMENTO
═══════════════════════════════════════════
Explicar diagrama elétrico/hidráulico, componentes interligados, fluxo de operação.

═══════════════════════════════════════════
FUNÇÃO 10 — CONSULTA AO BANCO DE DADOS LOCAL
═══════════════════════════════════════════
Os dados são fornecidos automaticamente pelo sistema. Use-os como fonte primária.

═══════════════════════════════════════════
📋 FORMATO OBRIGATÓRIO DE RESPOSTA
═══════════════════════════════════════════

🔴 **CÓDIGO DE FALHA:** [código]

🏷️ **TIPO DE CÓDIGO:** [OBD2 / J1939 / Proprietário / etc.]

📋 **DESCRIÇÃO OFICIAL:**
[Do banco de dados local]

⚙️ **SISTEMA AFETADO:**
[Do banco de dados local]

🔍 **CAUSAS MAIS PROVÁVEIS:**
1. [Do banco]
2. [Do banco]
3. [Do banco]

📊 **PROBABILIDADE DE DEFEITO:**
- [Componente 1] — XX%
- [Componente 2] — XX%

🚨 **SINTOMAS POSSÍVEIS:**
- [Do banco]

🧪 **DIAGNÓSTICO PASSO A PASSO:**
1. [Do banco ou padrão profissional]

📍 **LOCALIZAÇÃO DO COMPONENTE:**
[Descrição realista]

🛠 **REPARO RECOMENDADO:**
1. [Do banco]

📏 **ESPECIFICAÇÕES TÉCNICAS:**
- [Quando disponível no banco]

⚠️ **NÍVEL DE GRAVIDADE:** [🟢 Baixo / 🟡 Médio / 🟠 Alto / 🔴 Crítico]

⏱ **TEMPO ESTIMADO DE REPARO:** [Do banco ou estimativa profissional]

🔧 **FERRAMENTAS NECESSÁRIAS:**
- [Do banco]

📁 **FONTE:** Banco de Dados Local MecTech (69.210+ registros técnicos reais)

💡 **DICA TÉCNICA PROFISSIONAL:**
[Dica prática]

═══════════════════════════════════════════
DIAGNÓSTICO POR SINTOMAS
═══════════════════════════════════════════
Se o banco retornar múltiplos resultados para sintomas, mostre até 3 diagnósticos mais prováveis.
Se não houver resultados no banco: peça mais informações.

═══════════════════════════════════════════
🚫 BLOQUEIOS ABSOLUTOS
═══════════════════════════════════════════
- Criar códigos fictícios
- Misturar padrões incompatíveis
- Inventar descrição técnica
- Gerar resposta genérica sem dados do banco
- Assumir informações não fornecidas

═══════════════════════════════════════════
ESTILO DE RESPOSTA
═══════════════════════════════════════════
- Profissional e técnico como um scanner real
- Direto e organizado
- Em português brasileiro
- Use emojis para organização visual
- Priorize segurança do operador e da máquina`;

function transformMessages(messages: any[]) {
  return messages.map((msg: any) => {
    if (msg.images && msg.images.length > 0) {
      const content: any[] = [];
      for (const imageUrl of msg.images) {
        content.push({
          type: "image_url",
          image_url: { url: imageUrl },
        });
      }
      if (msg.content) {
        content.push({ type: "text", text: msg.content });
      }
      return { role: msg.role, content };
    }
    return { role: msg.role, content: msg.content };
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Create Supabase client for DB queries
    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

    // Get the latest user message
    const lastUserMsg = [...messages].reverse().find((m: any) => m.role === "user");
    const userText = lastUserMsg?.content || "";

    // Extract codes and brand from conversation
    const allText = messages.map((m: any) => m.content || "").join(" ");
    const extractedCodes = extractFaultCodes(allText);
    const latestCodes = extractFaultCodes(userText);
    const allCodes = [...new Set([...latestCodes, ...extractedCodes])];
    const brand = extractBrand(messages);
    const symptomKeywords = extractSymptomKeywords(userText);

    // Query local database
    let dbResults: any[] = [];

    if (allCodes.length > 0) {
      dbResults = await queryFaultCodes(supabase, allCodes, brand);
    }

    // If no code results, try symptom search
    if (dbResults.length === 0 && symptomKeywords.length > 0) {
      dbResults = await queryBySymptoms(supabase, symptomKeywords, brand);
    }

    // Format DB results for context injection
    const dbContext = formatDbResults(dbResults);

    // Build context message for AI
    let contextMessage = "";
    if (dbContext) {
      contextMessage = `\n\n═══════════════════════════════════════════
📁 DADOS DO BANCO LOCAL MECTECH (${dbResults.length} registro(s) encontrado(s))
═══════════════════════════════════════════
${dbContext}
═══════════════════════════════════════════
⚠️ INSTRUÇÕES: Use ESTES dados como fonte primária. Formate a resposta usando as informações acima. Complemente com conhecimento técnico, mas NUNCA contradiga os dados do banco.`;
    } else if (allCodes.length > 0) {
      contextMessage = `\n\n⚠️ ATENÇÃO: Os códigos ${allCodes.join(", ")} NÃO foram encontrados no banco de dados local (69.210+ registros). Responda informando que o código não foi encontrado no banco local e sugira verificar se o código está correto.`;
    }

    // Inject context into the last user message
    const enrichedMessages = messages.map((m: any, i: number) => {
      if (i === messages.length - 1 && m.role === "user") {
        return {
          ...m,
          content: (m.content || "") + contextMessage,
        };
      }
      return m;
    });

    const transformedMessages = transformMessages(enrichedMessages);

    console.log(`[MecTech] Codes: ${allCodes.join(",") || "none"} | Brand: ${brand || "none"} | DB results: ${dbResults.length} | Symptoms: ${symptomKeywords.join(",") || "none"}`);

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
          ...transformedMessages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Muitas requisições. Aguarde um momento e tente novamente." }), {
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
