import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BadgeCheck, BookOpen, Info } from "lucide-react";

type Source = "sae_generic" | "manufacturer_verified" | null | undefined;

interface DataSourceBadgeProps {
  source: Source;
  size?: "sm" | "md";
}

/**
 * Small inline badge that labels a fault code as either:
 * - "SAE/OBD genérico" — description built from public SAE J1939 / OBD-II
 *   templates, not officially validated by the manufacturer.
 * - "Verificado pelo fabricante" — cross-checked against an OEM manual /
 *   licensed technical database.
 */
export function DataSourceBadge({ source, size = "sm" }: DataSourceBadgeProps) {
  const isVerified = source === "manufacturer_verified";
  const iconClass = size === "md" ? "w-3.5 h-3.5" : "w-3 h-3";
  const cls = size === "md" ? "text-xs px-2 py-0.5" : "text-[10px] px-1.5 py-0.5";

  return (
    <TooltipProvider delayDuration={100}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge
            variant="outline"
            className={`gap-1 font-medium ${cls} ${
              isVerified
                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
            }`}
          >
            {isVerified ? (
              <BadgeCheck className={iconClass} />
            ) : (
              <BookOpen className={iconClass} />
            )}
            {isVerified ? "Verificado pelo fabricante" : "SAE/OBD genérico"}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs text-xs leading-relaxed">
          {isVerified
            ? "Descrição, causas e testes cruzados com manual oficial do fabricante ou base técnica licenciada."
            : "Descrição gerada a partir dos padrões públicos SAE J1939 / OBD-II. Confirme os detalhes específicos no manual do fabricante antes de executar reparos."}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

/**
 * Full-width disclaimer shown at the top of code listings.
 */
export function DataSourceDisclaimer() {
  return (
    <Alert className="border-amber-500/30 bg-amber-500/5">
      <Info className="h-4 w-4 text-amber-500" />
      <AlertTitle className="text-sm">Origem dos dados técnicos</AlertTitle>
      <AlertDescription className="text-xs leading-relaxed text-muted-foreground">
        Os códigos exibidos são interpretados a partir dos padrões públicos{" "}
        <strong>SAE J1939, J1587 e OBD-II</strong>. Códigos marcados como{" "}
        <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400">
          <BookOpen className="w-3 h-3" /> SAE/OBD genérico
        </span>{" "}
        seguem a estrutura oficial, mas a descrição textual não foi validada
        contra o manual do fabricante. Códigos marcados como{" "}
        <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
          <BadgeCheck className="w-3 h-3" /> Verificado pelo fabricante
        </span>{" "}
        foram cruzados com fonte oficial. Sempre confirme especificações,
        torques e procedimentos no manual da máquina antes de executar reparos.
      </AlertDescription>
    </Alert>
  );
}
