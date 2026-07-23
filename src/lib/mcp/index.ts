import { auth, defineMcp } from "@lovable.dev/mcp-js";
import searchFaultCodes from "./tools/search-fault-codes";
import getFaultCode from "./tools/get-fault-code";
import listHistory from "./tools/list-history";

const projectRef = import.meta.env.VITE_SUPABASE_PROJECT_ID ?? "project-ref-unset";

export default defineMcp({
  name: "mectech-mcp",
  title: "MecTech AI Diagnostic",
  version: "0.1.0",
  instructions:
    "Ferramentas de diagnóstico automotivo e máquinas pesadas do MecTech. Use search_fault_codes para procurar códigos (OBD2/J1939/SID/PID), get_fault_code_details para diagnóstico completo, e list_my_diagnostics para o histórico do usuário logado.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [searchFaultCodes, getFaultCode, listHistory],
});
