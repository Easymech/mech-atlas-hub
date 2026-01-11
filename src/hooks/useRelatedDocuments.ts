import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Content } from "./useContents";

// Known brands and systems to extract from conversation
const KNOWN_BRANDS = [
  "caterpillar", "cat", "komatsu", "volvo", "john deere", "deere", 
  "case", "new holland", "jcb", "hitachi", "liebherr", "bobcat",
  "scania", "mercedes", "volkswagen", "ford", "chevrolet", "fiat"
];

const KNOWN_SYSTEMS = [
  { keywords: ["elétrico", "eletrico", "fiação", "fiacao", "sensor", "ecu", "bateria", "alternador"], value: "elétrico" },
  { keywords: ["hidráulico", "hidraulico", "bomba", "cilindro", "válvula", "valvula", "pressão", "pressao", "óleo", "oleo"], value: "hidráulico" },
  { keywords: ["motor", "injeção", "injecao", "diesel", "combustível", "combustivel", "turbo", "arrefecimento"], value: "motor" },
  { keywords: ["transmissão", "transmissao", "câmbio", "cambio", "marcha", "embreagem", "conversor", "eixo"], value: "transmissão" },
  { keywords: ["pneumático", "pneumatico", "freio", "ar", "compressor", "suspensão", "suspensao"], value: "pneumático" },
];

function extractKeywords(messages: { role: string; content: string }[]) {
  const allText = messages.map(m => m.content.toLowerCase()).join(" ");
  
  // Extract brand
  let brand: string | null = null;
  for (const b of KNOWN_BRANDS) {
    if (allText.includes(b)) {
      brand = b === "cat" ? "caterpillar" : b === "deere" ? "john deere" : b;
      break;
    }
  }

  // Extract system
  let system: string | null = null;
  for (const s of KNOWN_SYSTEMS) {
    if (s.keywords.some(k => allText.includes(k))) {
      system = s.value;
      break;
    }
  }

  // Extract model patterns (alphanumeric like 320D, PC200-8, L120H)
  const modelPattern = /\b([a-z]{1,3}\s?\d{2,4}[a-z]?[-\s]?\d?)\b/gi;
  const modelMatches = allText.match(modelPattern);
  const model = modelMatches?.[0]?.toUpperCase() || null;

  return { brand, system, model };
}

export function useRelatedDocuments(
  messages: { role: string; content: string }[],
  enabled: boolean = true
) {
  const keywords = extractKeywords(messages);

  return useQuery({
    queryKey: ["related-documents", keywords],
    queryFn: async () => {
      // Only search if we have some context
      if (!keywords.brand && !keywords.system && !keywords.model) {
        return [];
      }

      let query = supabase
        .from("contents")
        .select("*")
        .order("views", { ascending: false })
        .limit(6);

      // Build OR conditions based on extracted keywords
      const conditions: string[] = [];

      if (keywords.brand) {
        conditions.push(`brand.ilike.%${keywords.brand}%`);
      }

      if (keywords.system) {
        conditions.push(`system.ilike.%${keywords.system}%`);
        conditions.push(`title.ilike.%${keywords.system}%`);
      }

      if (keywords.model) {
        conditions.push(`model.ilike.%${keywords.model}%`);
      }

      if (conditions.length > 0) {
        query = query.or(conditions.join(","));
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching related documents:", error);
        return [];
      }

      return (data || []) as Content[];
    },
    enabled: enabled && messages.length >= 2,
    staleTime: 30000, // Cache for 30 seconds
  });
}
