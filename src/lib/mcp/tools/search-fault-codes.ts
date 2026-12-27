declare const process: { env: Record<string, string | undefined> };
import { createClient } from "@supabase/supabase-js";
import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { z } from "zod";
import { literalSearchPattern } from "../../securityInputs";

function db(ctx: ToolContext) {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export default defineTool({
  name: "search_fault_codes",
  title: "Buscar códigos de falha",
  description:
    "Busca códigos de falha no banco MecTech (69k+ registros). Aceita códigos parciais (P0300, SPN 100, SID 22-3) ou palavras-chave, com filtros opcionais de marca e sistema.",
  inputSchema: {
    query: z.string().min(1).describe("Código, trecho de código ou palavra-chave a buscar."),
    brand: z.string().optional().describe("Marca (ex: Volvo, Caterpillar)."),
    system: z.string().optional().describe("Sistema (ex: Motor, Hidráulico)."),
    limit: z.number().int().min(1).max(50).optional().describe("Máximo de resultados (padrão 20)."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ query, brand, system, limit }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Não autenticado" }], isError: true };
    }
    const supabase = db(ctx);
    let q = supabase
      .from("fault_codes")
      .select("code,code_type,description,system,brand,model,severity,module")
      .or(`code.ilike.${literalSearchPattern(query)},description.ilike.${literalSearchPattern(query)}`)
      .limit(limit ?? 20);
    if (brand) q = q.ilike("brand", `%${brand}%`);
    if (system) q = q.ilike("system", `%${system}%`);
    const { data, error } = await q;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data ?? [], null, 2) }],
      structuredContent: { results: data ?? [] },
    };
  },
});
