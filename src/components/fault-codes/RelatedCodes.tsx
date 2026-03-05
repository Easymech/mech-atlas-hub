import { useRelatedCodes } from "@/hooks/useSmartSearch";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, GitCompareArrows, Layers } from "lucide-react";

interface RelatedCodesProps {
  code: string;
  system: string;
  brand: string | null;
  currentId: string;
  onNavigate: (code: string) => void;
}

export function RelatedCodes({ code, system, brand, currentId, onNavigate }: RelatedCodesProps) {
  const { data, isLoading } = useRelatedCodes(code, system, brand, currentId);

  if (isLoading || !data) return null;

  const { crossBrand, sameBrand, similar } = data;
  const hasAny = crossBrand.length > 0 || sameBrand.length > 0 || similar.length > 0;

  if (!hasAny) return null;

  return (
    <div className="mt-4 space-y-4">
      {crossBrand.length > 0 && (
        <div>
          <h5 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <GitCompareArrows className="w-4 h-4 text-primary" />
            Diagnóstico Cruzado — Outras Marcas
          </h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {crossBrand.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.code)}
                className="flex items-center gap-2 p-2.5 rounded-md border border-border bg-muted/30 hover:bg-muted/60 transition-colors text-left group"
              >
                <Badge variant="outline" className="font-mono text-xs shrink-0">
                  {item.code}
                </Badge>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground line-clamp-1">{item.description}</p>
                  {item.brand && <span className="text-xs text-primary font-medium">{item.brand}</span>}
                </div>
                <ArrowRight className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {sameBrand.length > 0 && (
        <div>
          <h5 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            Códigos Relacionados — Mesma Marca
          </h5>
          <div className="flex flex-wrap gap-2">
            {sameBrand.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.code)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-muted/30 hover:bg-muted/60 transition-colors text-xs"
              >
                <span className="font-mono font-semibold">{item.code}</span>
                <span className="text-muted-foreground">—</span>
                <span className="text-muted-foreground line-clamp-1 max-w-32">{item.description}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {similar.length > 0 && crossBrand.length === 0 && sameBrand.length === 0 && (
        <div>
          <h5 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" />
            Códigos Similares
          </h5>
          <div className="flex flex-wrap gap-2">
            {similar.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.code)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-muted/30 hover:bg-muted/60 transition-colors text-xs"
              >
                <span className="font-mono font-semibold">{item.code}</span>
                {item.brand && <Badge variant="outline" className="text-[10px] px-1 py-0">{item.brand}</Badge>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
