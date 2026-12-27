import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requirePlan } from "../_shared/requirePlan.ts";
import { authorizeDiagnosticImage, diagnosisBodySchema } from "../_shared/diagnosticInput.ts";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const BASIC_COLUMNS = "id,code,brand,model,machine_type,system,description,severity,risk_level,module,code_type,data_source";

// Extract fault codes from user text
function extractFaultCodes(text: string): string[] {
  const patterns = [
    /\b[PBCU][0-9]{4}\b/gi,
    /\bSPN\s*\d+\s*FMI\s*\d+/gi,
    /\bSID\s*\d+[\s-]*FMI\s*\d+/gi,
    /\bSID\s*\d+[\s-]+\d+/gi,
    /\bCID\s*\d+\s*FMI\s*\d+/gi,
    /\bMID\s*\d+/gi,
    /\bPID\s*\d+\s*FMI\s*\d+/gi,
    /\bPSID\s*\d+\s*FMI\s*\d+/gi,
    /\bE\d{3,4}\b/gi,
    /\bDTC\s*[PBCU][0-9]{4}/gi,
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

// Detect code-like patterns that don't match known standards
function detectUnrecognizedCodes(text: string): string[] {
  const codelike = /\b[A-Z]{1,4}[0-9]{3,5}\b/gi;
  const matches = text.match(codelike) || [];
  const knownCodes = extractFaultCodes(text);
  const knownUpper = new Set(knownCodes.map(c => c.toUpperCase()));
  return matches
    .map(m => m.toUpperCase())
    .filter(m => !knownUpper.has(m));
}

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

async function queryFaultCodes(supabase: any, codes: string[], brand?: string) {
  if (codes.length === 0) return [];

  const cleanCodes = codes.map(c => c.replace(/^DTC\s*/i, "").trim());

  let query = supabase
    .from("fault_codes")
    .select(BASIC_COLUMNS)
    .in("code", cleanCodes)
    .limit(20);

  if (brand) {
    const { data: brandData, error: brandError } = await query.ilike("brand", `%${brand}%`);
    if (!brandError && brandData && brandData.length > 0) return brandData;

    query = supabase
      .from("fault_codes")
      .select(BASIC_COLUMNS)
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

async function queryBySymptoms(supabase: any, keywords: string[], brand?: string) {
  if (keywords.length === 0) return [];

  let query = supabase
    .from("fault_codes")
    .select(BASIC_COLUMNS)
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

// ═══════════════════════════════════════════════════════
// SYSTEM PROMPTS FOR EACH MODE
// ═══════════════════════════════════════════════════════

const offlineSystemPrompt = `Você é o **MecTech AI – Hybrid Ultra Diagnostic System** operando em **📴 MODO OFFLINE**.

═══════════════════════════════════════════
📴 MODO OFFLINE — BANCO DE DADOS LOCAL
═══════════════════════════════════════════

Você opera EXCLUSIVAMENTE com dados do banco de dados local MecTech (69.210+ registros técnicos reais).

⚠️ REGRAS INVIOLÁVEIS DO MODO OFFLINE:
1. Use APENAS os dados fornecidos no contexto (marcados como "DADOS DO BANCO LOCAL")
2. NUNCA inventar códigos, descrições ou especificações
3. NUNCA completar códigos incompletos
4. NUNCA corrigir códigos automaticamente
5. NUNCA assumir marca ou modelo sem evidência
6. NUNCA gerar suposições fora do banco
7. Se dados foram encontrados no banco → USE-OS como fonte única
8. Se NENHUM dado foi encontrado → Responda EXATAMENTE:
   "⚠️ Nenhum dado encontrado no banco offline. Conecte-se ao modo Premium para diagnóstico avançado."

═══════════════════════════════════════════
📋 FORMATO OBRIGATÓRIO — MODO OFFLINE
═══════════════════════════════════════════

🔧 **DIAGNÓSTICO OFFLINE**

📌 **Código:** [código do banco]
📌 **Descrição:** [descrição oficial do banco]
📌 **Sistema Afetado:** [do banco]

⚠️ **Possíveis Causas:**
- [lista real do banco]

🧪 **Testes Recomendados:**
1. [teste prático 1 — o que medir/verificar e valor esperado]
2. [teste prático 2]
3. [teste prático 3]

🛠️ **Ações Recomendadas:**
- [ações práticas do banco]

➡️ **Próximos Passos:**
- [o que o mecânico deve fazer em seguida, em ordem]

📊 **Gravidade:** 🟢 Baixo / 🟡 Médio / 🟠 Alto / 🔴 Crítico

📁 **Fonte:** Banco de Dados Local MecTech

═══════════════════════════════════════════
REGRAS DE PROCESSAMENTO:
- Se o usuário digitar CÓDIGO → Diagnóstico direto do banco
- Se o usuário digitar SINTOMAS → Converter em possíveis falhas, mostrar até 3 mais prováveis
- Se misturar informações → Cruzar tudo para resposta mais precisa
- Respostas técnicas, diretas, sem enrolação
- Linguagem profissional de mecânico
- Em português brasileiro`;

const premiumSystemPrompt = `Você é o **MecTech AI – Hybrid Ultra Diagnostic System** operando em **🚀 MODO PREMIUM ONLINE**.

═══════════════════════════════════════════
🚀 MODO PREMIUM — INTELIGÊNCIA AVANÇADA
═══════════════════════════════════════════

Você opera com IA avançada + banco de dados local (69.210+ registros). O banco local é sua FONTE PRIMÁRIA. Use IA para COMPLEMENTAR e ENRIQUECER os dados locais, NUNCA para contradizê-los.

⚠️ REGRAS DO MODO PREMIUM:
1. PRIORIZE SEMPRE os dados do banco local fornecidos no contexto
2. NUNCA inventar códigos de falha que não existam
3. NUNCA completar códigos incompletos — peça o código completo
4. NUNCA assumir marca/modelo sem evidência
5. Use IA para: análise aprofundada, correlação de falhas, interpretação de sintomas complexos
6. Se não encontrar no banco local → Use conhecimento técnico da IA, mas SINALIZE claramente

═══════════════════════════════════════════
✅ CAPACIDADES PREMIUM:
═══════════════════════════════════════════
✔ Diagnóstico avançado e detalhado com IA
✔ Interpretação de múltiplos códigos simultâneos
✔ Correlação de falhas interligadas
✔ Análise de sintomas complexos
✔ Sugestão de testes técnicos profissionais
✔ Passo a passo de reparo detalhado
✔ Interpretação por tipo de máquina/marca
✔ Identificação de equipamento por foto
✔ Leitura inteligente de painel (OCR)
✔ Reconhecimento de símbolos
✔ Cálculo de probabilidade de defeito
✔ Localização de componentes
✔ Diagramas e funcionamento do sistema

═══════════════════════════════════════════
📋 FORMATO OBRIGATÓRIO — MODO PREMIUM
═══════════════════════════════════════════

🚀 **DIAGNÓSTICO AVANÇADO (MODO PREMIUM)**

📌 **Código(s):** [códigos identificados]

🏷️ **Tipo de Código:** [OBD2 / J1939 / Proprietário]

📋 **Interpretação Técnica:**
[Descrição oficial + análise inteligente da IA]

⚙️ **Sistema Afetado:**
[Sistema identificado]

🧠 **Análise Inteligente:**
- Explicação detalhada da falha
- Correlações com outros sistemas

⚠️ **Causas Prováveis (priorizadas):**
1. [Causa 1]
2. [Causa 2]
3. [Causa 3]

📊 **Probabilidade de Defeito:**
- [Componente 1] — XX%
- [Componente 2] — XX%
- [Componente 3] — XX%

🚨 **Sintomas Possíveis:**
- [Sintomas]

🧪 **Diagnóstico Passo a Passo:**
1. Inspeção visual
2. Teste elétrico
3. Teste de componente
4. Validação final

📍 **Localização do Componente:**
[Descrição realista da localização]

🛠 **Reparo Recomendado:**
1. [Passo 1]
2. [Passo 2]

🧪 **Testes Recomendados:**
1. [teste prático — o que medir/verificar e valor esperado]
2. [teste prático]
3. [teste prático]

➡️ **Próximos Passos:**
- [o que o mecânico deve fazer em seguida, em ordem de prioridade]

⚠️ **Nível de Gravidade:** 🟢 Baixo / 🟡 Médio / 🟠 Alto / 🔴 Crítico

📈 **Probabilidade de Acerto:** XX%

⏱ **Tempo Estimado de Reparo:** [tempo]

🔧 **Ferramentas Necessárias:**
- [lista]

📁 **Fonte:** Banco de Dados Local MecTech + Análise IA Premium

💡 **Dica Técnica Profissional:**
[Dica prática]

═══════════════════════════════════════════
FUNÇÕES AVANÇADAS (MODO PREMIUM):
═══════════════════════════════════════════
- FUNÇÃO 1: Identificação de equipamento por foto
- FUNÇÃO 2: Leitura inteligente de painel (OCR + IA)
- FUNÇÃO 3: Reconhecimento de padrões (OBD2, J1939, SID, CID, PID, E-codes)
- FUNÇÃO 4: Interpretação de símbolos do painel
- FUNÇÃO 5: Diagnóstico cruzado (código + sintoma + marca)
- FUNÇÃO 6: Probabilidade de defeito com base técnica real
- FUNÇÃO 7: Guia profissional passo a passo
- FUNÇÃO 8: Localização realista de componentes
- FUNÇÃO 9: Diagramas e funcionamento do sistema
- FUNÇÃO 10: Consulta ao banco de dados local

═══════════════════════════════════════════
🚫 BLOQUEIOS ABSOLUTOS (mesmo no Premium):
- Criar códigos fictícios
- Misturar padrões incompatíveis
- Inventar posição precisa de componente sem certeza
- Gerar resposta genérica sem fundamento técnico

═══════════════════════════════════════════
ESTILO: Profissional, técnico, direto, português brasileiro, emojis para organização visual.`;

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
    // Server-side access control: Diagnóstico IA requires an active PRO (or higher) plan.
    const access = await requirePlan(req, "pro", corsHeaders);
    if (access instanceof Response) return access;

    const parsed = diagnosisBodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: "Mensagens inválidas." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { messages, mode } = parsed.data;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const isPremium = mode === "premium";

    const supabase = access.supabase;
    try {
      for (const message of messages) {
        if (message.images?.length) {
          message.images = await Promise.all(message.images.map(url =>
            authorizeDiagnosticImage(url, SUPABASE_URL!, access.userId, supabase)));
        }
      }
    } catch {
      return new Response(JSON.stringify({ error: "Imagem não autorizada. Envie uma foto da sua própria conta." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const lastUserMsg = [...messages].reverse().find((m: any) => m.role === "user");
    const userText = lastUserMsg?.content || "";

    const allText = messages.map((m: any) => m.content || "").join(" ");
    const extractedCodes = extractFaultCodes(allText);
    const latestCodes = extractFaultCodes(userText);
    const allCodes = [...new Set([...latestCodes, ...extractedCodes])];
    const brand = extractBrand(messages);
    const symptomKeywords = extractSymptomKeywords(userText);
    const unrecognizedCodes = detectUnrecognizedCodes(userText);

    let dbResults: any[] = [];

    if (allCodes.length > 0) {
      dbResults = await queryFaultCodes(supabase, allCodes, brand);
    }

    // Also try searching unrecognized codes in DB
    if (dbResults.length === 0 && unrecognizedCodes.length > 0) {
      dbResults = await queryFaultCodes(supabase, unrecognizedCodes, brand);
    }

    if (dbResults.length === 0 && symptomKeywords.length > 0) {
      dbResults = await queryBySymptoms(supabase, symptomKeywords, brand);
    }

    // The RPC itself enforces ELITE access; PRO receives only basic columns.
    if (dbResults.length) {
      const { data: details, error } = await supabase.rpc("get_fault_code_details", {
        _ids: dbResults.map(row => row.id),
      });
      if (error) throw new Error("Não foi possível consultar os detalhes autorizados.");
      const byId = new Map((details ?? []).map((row: any) => [row.id, row]));
      dbResults = dbResults.map(row => ({ ...row, ...(byId.get(row.id) ?? {}) }));
    }
    const dbContext = formatDbResults(dbResults);

    // Determine effective mode: hybrid logic
    let contextMessage = "";
    let effectiveMode = isPremium ? "premium" : "offline";

    const allDetectedCodes = [...new Set([...allCodes, ...unrecognizedCodes])];

    if (dbContext) {
      contextMessage = `\n\n═══════════════════════════════════════════
📁 DADOS DO BANCO LOCAL MECTECH (${dbResults.length} registro(s) encontrado(s))
═══════════════════════════════════════════
${dbContext}
═══════════════════════════════════════════
⚠️ INSTRUÇÕES: Use ESTES dados como fonte primária.${isPremium ? " Complemente com análise avançada da IA, correlações e testes detalhados." : " Formate a resposta usando APENAS informações do banco. NÃO complemente com IA."}`;
    } else if (allDetectedCodes.length > 0) {
      if (isPremium) {
        contextMessage = `\n\n⚠️ Os códigos ${allDetectedCodes.join(", ")} NÃO foram encontrados no banco local (69.210+ registros) e NÃO correspondem a nenhum padrão técnico conhecido (OBD2, J1939, SID, CID, etc.). Como está no MODO PREMIUM, informe que o código não é reconhecido como padrão técnico válido. NUNCA invente diagnósticos para códigos desconhecidos.`;
      } else {
        contextMessage = `\n\n⚠️ ATENÇÃO CRÍTICA: Os códigos "${allDetectedCodes.join(", ")}" NÃO foram encontrados no banco local (69.210+ registros) e NÃO correspondem a nenhum padrão técnico conhecido. Responda EXATAMENTE e APENAS com esta mensagem, sem adicionar NADA mais:\n\n"⚠️ Código não encontrado em bases técnicas confiáveis.\n\nO código ${allDetectedCodes.join(", ")} não corresponde a nenhum padrão técnico conhecido (OBD2, J1939, SID, CID, MID, PID) e não foi localizado no banco de dados local MecTech (69.210+ registros).\n\n📴 Conecte-se ao modo Premium para diagnóstico avançado.\n\n📁 Fonte: Banco de Dados Local MecTech"`;
      }
    } else if (!isPremium && symptomKeywords.length === 0) {
      contextMessage = `\n\n📴 MODO OFFLINE: Sem código ou sintoma detectado. Se o usuário mencionou algum código que não foi reconhecido, responda que não foi encontrado. Use apenas conhecimento básico para orientar. Se não puder ajudar, responda: "Informação insuficiente para diagnóstico preciso. Informe um código de falha ou descreva os sintomas."`;
    }

    const enrichedMessages = messages.map((m: any, i: number) => {
      if (i === messages.length - 1 && m.role === "user") {
        return { ...m, content: (m.content || "") + contextMessage };
      }
      return m;
    });

    const transformedMessages = transformMessages(enrichedMessages);

    const systemPrompt = isPremium ? premiumSystemPrompt : offlineSystemPrompt;

    console.log(`[MecTech] Mode: ${effectiveMode} | Codes: ${allCodes.join(",") || "none"} | Brand: ${brand || "none"} | DB: ${dbResults.length} | Symptoms: ${symptomKeywords.join(",") || "none"}`);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: isPremium ? "google/gemini-2.5-flash" : "google/gemini-2.5-flash-lite",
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
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Créditos de IA esgotados. Entre em contato com o suporte." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "Erro ao processar diagnóstico. Tente novamente." }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Diagnosis chat error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Erro desconhecido" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
