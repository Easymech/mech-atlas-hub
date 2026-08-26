import { useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  CloudOff,
  HardDriveDownload,
  Heart,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  Wifi,
} from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useOfflineLibrary } from "@/hooks/useOfflineLibrary";
import { useFavorites } from "@/hooks/useFavorites";
import { OfflineBanner } from "@/components/offline/OfflineIndicator";

export default function Offline() {
  const { isOnline } = useOnlineStatus();
  const { codes, count, lastSync, isSyncing, syncEssentials, removeCode, clearAll } =
    useOfflineLibrary();
  const { favorites, isFromCache } = useFavorites();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return codes;
    return codes.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        c.system?.toLowerCase().includes(q),
    );
  }, [codes, query]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <OfflineBanner />

      <main className="flex-1 container mx-auto px-4 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-2">
              {isOnline ? (
                <Wifi className="w-6 h-6 text-primary" />
              ) : (
                <CloudOff className="w-6 h-6 text-destructive" />
              )}
              Modo Offline
            </h1>
            <p className="text-muted-foreground mt-1">
              Conteúdo técnico salvo no dispositivo para uso em campo sem internet.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="industrial" onClick={syncEssentials} disabled={isSyncing || !isOnline}>
              {isSyncing ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-2" />
              )}
              Baixar essenciais
            </Button>
            {count > 0 && (
              <Button variant="steel" onClick={clearAll}>
                <Trash2 className="w-4 h-4 mr-2" />
                Limpar
              </Button>
            )}
          </div>
        </div>

        {/* Status */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Conexão</CardDescription>
              <CardTitle className={isOnline ? "text-primary" : "text-destructive"}>
                {isOnline ? "Online" : "Sem internet"}
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Códigos no dispositivo</CardDescription>
              <CardTitle>{count.toLocaleString("pt-BR")}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Último download</CardDescription>
              <CardTitle className="text-base">
                {lastSync
                  ? new Date(lastSync).toLocaleString("pt-BR", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Nunca"}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Favorites (cached) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              Favoritos{" "}
              {isFromCache && favorites.length > 0 && (
                <Badge variant="outline">cache local</Badge>
              )}
            </CardTitle>
            <CardDescription>
              Seus favoritos ficam salvos no dispositivo e continuam acessíveis sem internet.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {favorites.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Nenhum favorito salvo. Marque códigos de falha como favoritos enquanto estiver
                online.
              </p>
            ) : (
              <ul className="space-y-2">
                {favorites.map((f) => (
                  <li
                    key={f.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg bg-secondary/50 border border-border"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-foreground truncate">{f.content_title}</p>
                      {f.content_description && (
                        <p className="text-sm text-muted-foreground truncate">
                          {f.content_description}
                        </p>
                      )}
                    </div>
                    <Badge variant="secondary" className="flex-shrink-0">
                      {f.content_type}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Offline codes */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HardDriveDownload className="w-5 h-5 text-primary" />
              Biblioteca técnica offline
            </CardTitle>
            <CardDescription>
              Diagnóstico completo (sintomas, causas, testes e soluções) disponível sem conexão.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar no pacote offline (ex: P0300, motor...)"
                className="pl-9 h-11"
              />
            </div>

            {codes.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Nenhum conteúdo salvo ainda. Toque em “Baixar essenciais” enquanto tiver internet.
              </p>
            ) : filtered.length === 0 ? (
              <p className="text-muted-foreground text-sm">Nada encontrado no pacote offline.</p>
            ) : (
              <Accordion type="single" collapsible className="space-y-3">
                {filtered.map((fault) => (
                  <AccordionItem
                    key={fault.code}
                    value={fault.code}
                    className="border border-border rounded-lg bg-card overflow-hidden"
                  >
                    <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-muted/50">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 text-left w-full">
                        <Badge variant="outline" className="font-mono flex-shrink-0 w-fit">
                          {fault.code}
                        </Badge>
                        <span className="text-sm text-foreground line-clamp-2">
                          {fault.description}
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4 space-y-4">
                      <OfflineSection title="Sintomas" items={fault.symptoms} />
                      <OfflineSection title="Causas prováveis" items={fault.probable_causes} />
                      <OfflineSection title="Testes recomendados" items={fault.recommended_tests} />
                      <OfflineSection
                        title="Passo a passo"
                        items={fault.step_by_step_diagnosis}
                        ordered
                      />
                      <OfflineSection title="Soluções" items={fault.solutions} />
                      <OfflineSection title="Ferramentas" items={fault.tools_needed} />
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Badge variant="outline" className="capitalize">
                          {fault.system}
                        </Badge>
                        {fault.code_type && <Badge variant="outline">{fault.code_type}</Badge>}
                        {fault.repair_time && (
                          <Badge variant="outline">⏱ {fault.repair_time}</Badge>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => removeCode(fault.code)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Remover do dispositivo
                      </Button>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}

function OfflineSection({
  title,
  items,
  ordered,
}: {
  title: string;
  items?: string[] | null;
  ordered?: boolean;
}) {
  if (!items || items.length === 0) return null;
  const List = ordered ? "ol" : "ul";
  return (
    <div>
      <h4 className="font-semibold text-foreground mb-1 text-sm">{title}</h4>
      <List
        className={`${ordered ? "list-decimal" : "list-disc"} list-inside space-y-1 text-sm text-muted-foreground`}
      >
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </List>
    </div>
  );
}
