import { Link } from "react-router-dom";
import { CloudOff, HardDriveDownload } from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useOfflineLibrary } from "@/hooks/useOfflineLibrary";

/** Compact connectivity + offline package status shown in the header. */
export function OfflineIndicator() {
  const { isOffline } = useOnlineStatus();
  const { count } = useOfflineLibrary();

  if (!isOffline) {
    return (
      <Link
        to="/offline"
        className="hidden lg:flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
        title="Modo offline / pacote no dispositivo"
      >
        <HardDriveDownload className="w-4 h-4" />
        {count > 0 ? `${count} offline` : "Offline"}
      </Link>
    );
  }

  return (
    <Link
      to="/offline"
      className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-bold bg-destructive/15 text-destructive border border-destructive/30 animate-pulse"
    >
      <CloudOff className="w-4 h-4" />
      Sem internet
    </Link>
  );
}

/** Full-width warning bar used inside offline-capable pages. */
export function OfflineBanner() {
  const { isOffline } = useOnlineStatus();
  if (!isOffline) return null;

  return (
    <div className="bg-destructive/10 border-b border-destructive/30">
      <div className="container mx-auto px-4 py-2 flex items-center gap-2 text-sm text-destructive">
        <CloudOff className="w-4 h-4 flex-shrink-0" />
        <span className="font-medium">Modo offline ativo</span>
        <span className="text-destructive/80 hidden sm:inline">
          — exibindo apenas favoritos e conteúdo salvo no dispositivo.
        </span>
        <Link to="/offline" className="ml-auto underline font-medium whitespace-nowrap">
          Ver pacote offline
        </Link>
      </div>
    </div>
  );
}
