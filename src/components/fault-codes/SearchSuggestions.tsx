import { SearchSuggestion } from "@/hooks/useSmartSearch";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Zap, Droplets, Settings, Cog, Wind, Cpu, Loader2 } from "lucide-react";

const systemIcons: Record<string, React.ElementType> = {
  eletrico: Zap,
  hidraulico: Droplets,
  motor: Settings,
  transmissao: Cog,
  pneumatico: Wind,
  eletronico: Cpu,
};

interface SearchSuggestionsProps {
  suggestions: SearchSuggestion[];
  isLoading: boolean;
  onSelect: (code: string) => void;
  visible: boolean;
}

export function SearchSuggestions({ suggestions, isLoading, onSelect, visible }: SearchSuggestionsProps) {
  if (!visible) return null;

  const Icon = (system: string) => systemIcons[system] || AlertTriangle;

  return (
    <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-card border border-border rounded-lg shadow-xl max-h-80 overflow-y-auto">
      {isLoading ? (
        <div className="flex items-center gap-2 p-4 text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="text-sm">Buscando sugestões...</span>
        </div>
      ) : suggestions.length > 0 ? (
        <ul>
          {suggestions.map((s) => {
            const SysIcon = Icon(s.system);
            return (
              <li
                key={s.id}
                className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 cursor-pointer transition-colors border-b border-border/50 last:border-0"
                onClick={() => onSelect(s.code)}
              >
                <SysIcon className="w-4 h-4 text-primary flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-sm text-foreground">{s.code}</span>
                    {s.brand && (
                      <Badge variant="outline" className="text-xs px-1.5 py-0">
                        {s.brand}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1">{s.description}</p>
                </div>
                <Badge
                  variant={s.severity === "critical" ? "destructive" : "secondary"}
                  className="text-xs flex-shrink-0"
                >
                  {s.severity === "critical" ? "Crítico" : s.severity === "high" ? "Alto" : s.severity === "medium" ? "Médio" : "Baixo"}
                </Badge>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="p-4 text-sm text-muted-foreground text-center">Nenhuma sugestão encontrada</p>
      )}
    </div>
  );
}
