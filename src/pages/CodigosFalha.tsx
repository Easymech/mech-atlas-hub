import { useState, useCallback, useRef, useMemo } from "react";
import { OcrScanner } from "@/components/diagnostico/OcrScanner";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useFaultCodes, useFaultCodesCount } from "@/hooks/useFaultCodes";
import { useSmartSearch } from "@/hooks/useSmartSearch";
import { useVoiceSearch } from "@/hooks/useVoiceSearch";
import { useSubscription } from "@/hooks/useSubscription";
import { PaywallOverlay } from "@/components/PaywallOverlay";
import { SearchSuggestions } from "@/components/fault-codes/SearchSuggestions";
import { RelatedCodes } from "@/components/fault-codes/RelatedCodes";
import { DiagnosticTrail } from "@/components/fault-codes/DiagnosticTrail";
import { DataSourceBadge, DataSourceDisclaimer } from "@/components/fault-codes/DataSourceBadge";
import { OfflineBanner } from "@/components/offline/OfflineIndicator";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useOfflineLibrary } from "@/hooks/useOfflineLibrary";
import { toast } from "sonner";
import {
  Search,
  AlertTriangle,
  Zap,
  Droplets,
  Settings,
  Cog,
  Wind,
  Cpu,
  Loader2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Wrench,
  TestTube,
  Mic,
  MicOff,
  HardDriveDownload,
  CheckCheck,
} from "lucide-react";

const systemOptions = [
  { value: "motor", label: "Motor", icon: Settings },
  { value: "hidraulico", label: "Sistema Hidráulico", icon: Droplets },
  { value: "eletronico", label: "Eletrônica Embarcada", icon: Cpu },
  { value: "transmissao", label: "Transmissão", icon: Cog },
  { value: "freios", label: "Freios", icon: AlertTriangle },
  { value: "arrefecimento", label: "Arrefecimento", icon: Droplets },
  { value: "combustivel", label: "Combustível", icon: Zap },
  { value: "direcao", label: "Direção", icon: Cog },
  { value: "aftertreatment", label: "Aftertreatment / Emissões", icon: Wind },
  { value: "sensores", label: "Sensores", icon: Cpu },
];


const getSeverityBadge = (severity: string) => {
  switch (severity) {
    case "critical":
      return (
        <Badge variant="destructive" className="flex items-center gap-1">
          <XCircle className="w-3 h-3" />
          Crítico
        </Badge>
      );
    case "high":
      return (
        <Badge className="bg-destructive/80 hover:bg-destructive flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          Alto
        </Badge>
      );
    case "medium":
      return (
        <Badge className="bg-primary/80 hover:bg-primary flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" />
          Médio
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary" className="flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          Baixo
        </Badge>
      );
  }
};

export default function CodigosFalha() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSystem, setSelectedSystem] = useState<string>("");
  const [selectedCodeType, setSelectedCodeType] = useState<string>("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const filterParams = {
    query: searchQuery || undefined,
    system: selectedSystem || undefined,
    codeType: selectedCodeType || undefined,
  };

  const { data: onlineFaultCodes, isLoading: onlineLoading } = useFaultCodes(filterParams);
  const { data: totalCount } = useFaultCodesCount(filterParams);

  const { data: suggestions, isLoading: suggestionsLoading } = useSmartSearch(searchQuery);

  const { hasAccess } = useSubscription();

  /* ----- Offline (field) mode ----- */
  const { isOffline } = useOnlineStatus();
  const {
    codes: offlineCodes,
    isCodeOffline,
    saveCode,
    removeCode,
  } = useOfflineLibrary();

  const offlineResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return offlineCodes.filter((c) => {
      if (q && !(c.code.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q)))
        return false;
      if (selectedSystem && c.system !== selectedSystem) return false;
      if (selectedCodeType && c.code_type !== selectedCodeType) return false;
      return true;
    });
  }, [offlineCodes, searchQuery, selectedSystem, selectedCodeType]);

  const faultCodes = isOffline ? offlineResults : onlineFaultCodes;
  const isLoading = isOffline ? false : onlineLoading;
  const resultTotal = isOffline ? offlineResults.length : totalCount;

  const handleVoiceResult = useCallback((transcript: string) => {
    setSearchQuery(transcript);
    toast.success(`Busca por voz: "${transcript}"`);
  }, []);

  const handleVoiceError = useCallback((error: string) => {
    toast.error(error);
  }, []);

  const { isListening, isSupported, transcript, toggleListening } = useVoiceSearch({
    onResult: handleVoiceResult,
    onError: handleVoiceError,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
  };

  const handleSuggestionSelect = (code: string) => {
    setSearchQuery(code);
    setShowSuggestions(false);
  };

  const handleNavigateToCode = (code: string) => {
    setSearchQuery(code);
    setShowSuggestions(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <OfflineBanner />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-12 px-4 bg-gradient-steel border-b border-border">
          <div className="container mx-auto text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-destructive/10 mb-4">
              <AlertTriangle className="w-8 h-8 text-destructive" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Códigos de <span className="text-gradient-industrial">Falha & Scanner</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Base de dados completa com códigos de erro, significados técnicos, 
              causas prováveis e procedimentos de diagnóstico.
            </p>
          </div>
        </section>

        {/* Search Section */}
        <section className="py-8 px-4 border-b border-border">
          <div className="container mx-auto">
            <form onSubmit={handleSearch} className="max-w-4xl mx-auto space-y-3">
              {/* Search bar - full width */}
              <div className="relative" ref={searchRef}>
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  value={isListening ? transcript || searchQuery : searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  placeholder={isListening ? "Ouvindo..." : "Buscar código de erro (ex: P0300, SPN 520, E003...)"}
                  className={`pl-10 pr-12 h-12 ${isListening ? "ring-2 ring-destructive/50 animate-pulse" : ""}`}
                />
                {isSupported && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          type="button"
                          variant={isListening ? "destructive" : "ghost"}
                          size="icon"
                          onClick={toggleListening}
                          className={`absolute right-1 top-1/2 -translate-y-1/2 h-10 w-10 ${
                            isListening ? "animate-pulse" : ""
                          }`}
                        >
                          {isListening ? (
                            <MicOff className="w-5 h-5" />
                          ) : (
                            <Mic className="w-5 h-5" />
                          )}
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        {isListening ? "Parar de ouvir" : "Buscar por voz"}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
                <SearchSuggestions
                  suggestions={suggestions || []}
                  isLoading={suggestionsLoading}
                  onSelect={handleSuggestionSelect}
                  visible={showSuggestions && searchQuery.length >= 2}
                />
              </div>

              {/* OCR Scanner */}
              <OcrScanner
                onCodesFound={(codes) => {
                  const code = codes[0] || "";
                  setSearchQuery(code);
                  setSelectedSystem("");
                  setSelectedCodeType("");
                  setShowSuggestions(false);
                  toast.success(`Código "${code}" inserido na busca`);
                  setTimeout(() => {
                    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }, 500);
                }}
              />

              {/* Filters row */}
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-center">
                <Select value={selectedSystem} onValueChange={(v) => setSelectedSystem(v === "all" ? "" : v)}>
                  <SelectTrigger className="h-11 w-full sm:w-auto sm:min-w-[180px]">
                    <SelectValue placeholder="Sistema" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os sistemas</SelectItem>
                    {systemOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        <span className="flex items-center gap-2">
                          <option.icon className="w-4 h-4" />
                          {option.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedCodeType || "all"} onValueChange={(v) => setSelectedCodeType(v === "all" ? "" : v)}>
                  <SelectTrigger className="h-11 w-full sm:w-auto sm:min-w-[180px]">
                    <SelectValue placeholder="Tipo de Código" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os tipos</SelectItem>
                    <SelectItem value="SPN/FMI">SPN/FMI (J1939)</SelectItem>
                    <SelectItem value="MID/PID/FMI">MID/PID/FMI</SelectItem>
                    <SelectItem value="MID/SID/FMI">MID/SID/FMI</SelectItem>
                    <SelectItem value="DTC">DTC (OBD-II)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </form>
          </div>
        </section>

        {/* Results Section */}
        <section className="py-8 px-4" ref={resultsRef}>
          <div className="container mx-auto max-w-4xl">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="ml-3 text-muted-foreground">Buscando códigos...</span>
              </div>
            ) : faultCodes && faultCodes.length > 0 ? (
              <>
                <div className="mb-6 space-y-4">
                  <DataSourceDisclaimer />
                  <p className="text-muted-foreground">
                    {isOffline && (
                      <span className="font-semibold text-destructive">Pacote offline: </span>
                    )}
                    Mostrando {faultCodes.length} de{" "}
                    <span className="font-semibold text-foreground">
                      {resultTotal !== undefined ? resultTotal.toLocaleString("pt-BR") : "..."}
                    </span>{" "}
                    resultado{resultTotal !== 1 ? "s" : ""}
                  </p>
                </div>

                <Accordion type="single" collapsible className="space-y-4">
                  {faultCodes.map((fault) => (
                    <AccordionItem
                      key={fault.id}
                      value={fault.id}
                      className="border border-border rounded-lg bg-card overflow-hidden"
                    >
                      <AccordionTrigger className="px-4 sm:px-6 py-4 hover:no-underline hover:bg-muted/50">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 flex-1 text-left w-full">
                          <div className="flex items-center justify-between sm:justify-start gap-3">
                            <Badge variant="outline" className="font-mono text-sm sm:text-lg px-2 sm:px-3 py-1 flex-shrink-0">
                              {fault.code}
                            </Badge>
                            <div className="sm:hidden">
                              {getSeverityBadge(fault.severity)}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0 space-y-2">
                            <p className="font-medium text-foreground text-sm sm:text-base line-clamp-2 sm:line-clamp-1">
                              {fault.description}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-muted-foreground">
                              <DataSourceBadge source={fault.data_source} />
                              {fault.brand && (
                                <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                                  {fault.brand}
                                </Badge>
                              )}
                              {fault.model && (
                                <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                                  {fault.model}
                                </Badge>
                              )}
                              {fault.machine_type && (
                                <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                                  {fault.machine_type}
                                </Badge>
                              )}
                              <Badge variant="outline" className="text-xs px-1.5 py-0.5 capitalize">
                                {fault.system}
                              </Badge>
                            </div>
                          </div>
                          <div className="hidden sm:block flex-shrink-0">
                            {getSeverityBadge(fault.severity)}
                          </div>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="px-6 pb-6 pt-2">
                        <div className="space-y-6">
                          {/* Offline availability */}
                          <div className="flex justify-end">
                            {isCodeOffline(fault.code) ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-primary"
                                onClick={() => removeCode(fault.code)}
                              >
                                <CheckCheck className="w-4 h-4 mr-2" />
                                Salvo offline
                              </Button>
                            ) : (
                              <Button variant="steel" size="sm" onClick={() => saveCode(fault)}>
                                <HardDriveDownload className="w-4 h-4 mr-2" />
                                Salvar offline
                              </Button>
                            )}
                          </div>

                          {/* Description + metadata */}
                          <div>
                            <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                              <AlertTriangle className="w-4 h-4 text-primary" />
                              Descrição Técnica
                            </h4>
                            <p className="text-muted-foreground">{fault.description}</p>
                            <div className="flex flex-wrap gap-2 mt-3">
                              {fault.module && <Badge variant="outline" className="text-xs">Módulo: {fault.module}</Badge>}
                              {fault.code_type && <Badge variant="outline" className="text-xs">Tipo: {fault.code_type}</Badge>}
                              {fault.repair_time && <Badge variant="outline" className="text-xs">⏱ Reparo: {fault.repair_time}</Badge>}
                            </div>
                            {fault.risk_level && (
                              <p className="text-sm text-destructive mt-2">⚠️ Risco: {fault.risk_level}</p>
                            )}
                            {fault.impact && (
                              <p className="text-sm text-muted-foreground mt-1">💥 Impacto: {fault.impact}</p>
                            )}
                          </div>

                          {/* Symptoms */}
                          {fault.symptoms && fault.symptoms.length > 0 && (
                            <div>
                              <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4 text-primary" />
                                Sintomas
                              </h4>
                              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                                {fault.symptoms.map((s, i) => <li key={i}>{s}</li>)}
                              </ul>
                            </div>
                          )}

                          <PaywallOverlay requiredPlan="elite" hasAccess={hasAccess("elite")} featureName="Detalhes Técnicos">
                          {/* Diagnostic Trail */}
                          <DiagnosticTrail fault={fault} />


                          {/* Probable Causes */}
                          {fault.probable_causes && fault.probable_causes.length > 0 && (
                            <div>
                              <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                                <Wrench className="w-4 h-4 text-primary" />
                                Causas Prováveis
                              </h4>
                              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                                {fault.probable_causes.map((cause, index) => (
                                  <li key={index}>{cause}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* Step-by-step Diagnosis */}
                          {fault.step_by_step_diagnosis && fault.step_by_step_diagnosis.length > 0 && (
                            <div>
                              <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                                <TestTube className="w-4 h-4 text-primary" />
                                Diagnóstico Passo a Passo
                              </h4>
                              <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                                {fault.step_by_step_diagnosis.map((step, index) => (
                                  <li key={index}>{step}</li>
                                ))}
                              </ol>
                            </div>
                          )}

                          {/* Recommended Tests */}
                          {fault.recommended_tests && fault.recommended_tests.length > 0 && (
                            <div>
                              <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                                <TestTube className="w-4 h-4 text-primary" />
                                Testes Recomendados
                              </h4>
                              <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                                {fault.recommended_tests.map((test, index) => (
                                  <li key={index}>{test}</li>
                                ))}
                              </ol>
                            </div>
                          )}

                          {/* Tools Needed */}
                          {fault.tools_needed && fault.tools_needed.length > 0 && (
                            <div>
                              <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                                <Wrench className="w-4 h-4 text-primary" />
                                Ferramentas Necessárias
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {fault.tools_needed.map((tool, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs">{tool}</Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Solutions */}
                          {fault.solutions && fault.solutions.length > 0 && (
                            <div>
                              <h4 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-primary" />
                                Soluções Recomendadas
                              </h4>
                              <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                                {fault.solutions.map((solution, index) => (
                                  <li key={index}>{solution}</li>
                                ))}
                              </ol>
                            </div>
                          )}
                          </PaywallOverlay>

                          <RelatedCodes
                            code={fault.code}
                            system={fault.system}
                            brand={fault.brand}
                            currentId={fault.id}
                            onNavigate={handleNavigateToCode}
                          />
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </>
            ) : (
              <div className="text-center py-20">
                <AlertTriangle className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">
                   {searchQuery || selectedSystem || selectedCodeType
                    ? "Nenhum código encontrado"
                    : "Busque um código de erro"}
                </h3>
                <p className="text-muted-foreground">
                  {searchQuery || selectedSystem || selectedCodeType
                    ? "Tente ajustar os filtros ou buscar por outro código."
                    : "Digite o código de erro para encontrar informações técnicas detalhadas."}
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
