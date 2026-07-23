declare const process: { env: Record<string, string | undefined> };
import { createClient } from "@supabase/supabase-js";
import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { z } from "zod";

function db(ctx: ToolContext) {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export default defineTool({
  name: "get_fault_code_details",
  title: "Detalhes do código de falha",
  description:
    "Retorna diagnóstico técnico completo de um código de falha (causas, sintomas, soluções, passo a passo, ferramentas) do banco MecTech.",
  inputSchema: {
    code: z.string().min(1).describe("Código exato (ex: P0300, SPN 100 FMI 1, SID 22-3)."),
    brand: z.string().optional().describe("Marca para filtrar."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ code, brand }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Não autenticado" }], isError: true };
    }
    const supabase = db(ctx);
    let q = supabase.from("fault_codes").select("*").ilike("code", code.trim()).limit(10);
    if (brand) q = q.ilike("brand", `%${brand}%`);
    const { data, error } = await q;
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    if (!data?.length) {
      return {
        content: [{ type: "text", text: `⚠️ Código "${code}" não encontrado no banco MecTech.` }],
        structuredContent: { results: [] },
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      structuredContent: { results: data },
    };
  },
});
