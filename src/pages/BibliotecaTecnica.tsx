import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PaywallOverlay } from "@/components/PaywallOverlay";
import { useSubscription } from "@/hooks/useSubscription";
import {
  BookOpen,
  Search,
  Zap,
  Cog,
  Cpu,
  Gauge,
  Thermometer,
  Wrench,
  ChevronRight,
  Lock,
  FileText,
  ListChecks,
  CircuitBoard,
  Fuel,
  Fan,
  ShieldCheck,
} from "lucide-react";

interface TechGuide {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: React.ElementType;
  steps: string[];
  brands: string[];
  difficulty: "Básico" | "Intermediário" | "Avançado";
}

const techCategories = [
  { id: "all", label: "Todos", icon: BookOpen },
  { id: "motor", label: "Motor", icon: Cog },
  { id: "eletrica", label: "Elétrica", icon: Zap },
  { id: "eletronica", label: "Eletrônica", icon: Cpu },
  { id: "hidraulica", label: "Hidráulica", icon: Gauge },
  { id: "arrefecimento", label: "Arrefecimento", icon: Thermometer },
  { id: "transmissao", label: "Transmissão", icon: Wrench },
  { id: "combustivel", label: "Combustível", icon: Fuel },
  { id: "freios", label: "Freios", icon: ShieldCheck },
];

const techGuides: TechGuide[] = [
  {
    id: "1",
    title: "Diagnóstico de Falhas no Sistema Common Rail",
    description: "Procedimento completo para identificação e reparo de falhas no sistema de injeção Common Rail em motores diesel.",
    category: "combustivel",
    icon: Fuel,
    steps: [
      "Conectar scanner e verificar códigos de falha ativos",
      "Verificar pressão do rail com manômetro (valor nominal: 250-1800 bar)",
      "Testar válvula reguladora de pressão (resistência: 3-5 Ω)",
      "Inspecionar injetores com teste de retorno (máx. 60 ml/min)",
      "Verificar bomba de alta pressão e válvula de alívio",
      "Checar fiação e conectores do sensor de pressão do rail",
    ],
    brands: ["Caterpillar", "Volvo", "Scania", "Mercedes-Benz"],
    difficulty: "Avançado",
  },
  {
    id: "2",
    title: "Sistema de Arrefecimento - Inspeção e Manutenção",
    description: "Guia completo para inspeção do sistema de arrefecimento incluindo radiador, termostato, bomba d'água e mangueiras.",
    category: "arrefecimento",
    icon: Thermometer,
    steps: [
      "Verificar nível e condição do líquido de arrefecimento",
      "Testar pressão do sistema (válvula da tampa: 0.9-1.2 bar)",
      "Inspecionar termostato (abertura: 82-88°C)",
      "Verificar bomba d'água (folga e vazamento pelo retentor)",
      "Inspecionar mangueiras, abraçadeiras e intercooler",
      "Testar sensor de temperatura (resistência vs temperatura)",
    ],
    brands: ["John Deere", "Komatsu", "Volvo", "CAT"],
    difficulty: "Intermediário",
  },
  {
    id: "3",
    title: "Diagnóstico Elétrico com Multímetro",
    description: "Técnicas profissionais de medição elétrica para diagnóstico de sensores, atuadores e chicotes em máquinas pesadas.",
    category: "eletrica",
    icon: Zap,
    steps: [
      "Verificar tensão da bateria (12.6V / 25.2V nominal)",
      "Testar alternador (13.8-14.4V em rotação)",
      "Medir resistência de sensores (conforme especificação)",
      "Teste de queda de tensão em circuitos (máx. 0.5V)",
      "Verificar aterramento dos módulos eletrônicos",
      "Inspecionar chicotes com teste de continuidade",
    ],
    brands: ["Universal", "Todas as marcas"],
    difficulty: "Intermediário",
  },
  {
    id: "4",
    title: "Sistema Hidráulico - Diagnóstico de Pressão",
    description: "Procedimentos para diagnóstico de sistemas hidráulicos incluindo bomba, válvulas, cilindros e mangueiras.",
    category: "hidraulica",
    icon: Gauge,
    steps: [
      "Verificar nível e condição do óleo hidráulico",
      "Instalar manômetro na linha de pressão principal",
      "Testar pressão de alívio do sistema (conforme manual)",
      "Verificar vazão da bomba hidráulica",
      "Inspecionar cilindros por vazamento interno",
      "Testar válvulas de controle direcional",
      "Checar filtros e trocar se necessário",
    ],
    brands: ["Komatsu", "Caterpillar", "Hitachi", "Liebherr", "JCB"],
    difficulty: "Avançado",
  },
  {
    id: "5",
    title: "Módulo ECU/ECM - Comunicação e Diagnóstico",
    description: "Como diagnosticar falhas de comunicação em módulos eletrônicos (ECU/ECM) e redes CAN Bus em veículos e máquinas.",
    category: "eletronica",
    icon: CircuitBoard,
    steps: [
      "Verificar alimentação do módulo (pinos de força e terra)",
      "Testar rede CAN Bus (resistência terminal: 60Ω entre CAN_H e CAN_L)",
      "Verificar integridade da fiação CAN (120Ω em cada extremidade)",
      "Conectar scanner e verificar comunicação com todos os módulos",
      "Analisar códigos de falha de comunicação (U-codes)",
      "Verificar versão de software do módulo",
    ],
    brands: ["Scania", "MAN", "IVECO", "Mercedes-Benz", "Volvo"],
    difficulty: "Avançado",
  },
  {
    id: "6",
    title: "Transmissão Powershift - Manutenção Preventiva",
    description: "Guia de manutenção preventiva para transmissões Powershift em pás carregadeiras e tratores.",
    category: "transmissao",
    icon: Cog,
    steps: [
      "Verificar nível e condição do óleo de transmissão",
      "Coletar amostra para análise de óleo",
      "Verificar pressão das embreagens (valores conforme manual)",
      "Inspecionar filtros da transmissão",
      "Testar conversor de torque (stall test)",
      "Verificar ajuste de linkagens e cabos de controle",
    ],
    brands: ["John Deere", "Case IH", "Volvo", "Komatsu"],
    difficulty: "Intermediário",
  },
  {
    id: "7",
    title: "Motor Diesel - Ajuste de Válvulas",
    description: "Procedimento passo a passo para ajuste de válvulas (folga) em motores diesel de máquinas pesadas e caminhões.",
    category: "motor",
    icon: Cog,
    steps: [
      "Aquecer motor à temperatura de operação",
      "Remover tampa de válvulas e identificar ordem de ignição",
      "Posicionar cilindro nº1 no PMS (ponto morto superior)",
      "Medir folga com calibrador de lâminas (admissão/escape)",
      "Ajustar parafuso regulador conforme especificação",
      "Girar virabrequim 360° e repetir para cilindros restantes",
      "Reinstalar tampa com torque especificado",
    ],
    brands: ["Mercedes-Benz", "Scania", "Volvo", "MAN", "Caterpillar"],
    difficulty: "Avançado",
  },
  {
    id: "8",
    title: "Sistema de Freio a Ar - Inspeção Completa",
    description: "Checklist profissional para inspeção do sistema de freio a ar comprimido em caminhões e máquinas pesadas.",
    category: "freios",
    icon: ShieldCheck,
    steps: [
      "Verificar pressão do compressor (corte: 8.5-10 bar)",
      "Testar válvula de segurança e governador",
      "Inspecionar reservatórios de ar (drenar água)",
      "Verificar câmaras de freio (curso do pushrod)",
      "Testar válvula de freio (pedal) e relé",
      "Inspecionar lonas/pastilhas e tambores/discos",
      "Testar freio de estacionamento (spring brake)",
    ],
    brands: ["Scania", "Mercedes-Benz", "Volvo", "MAN", "DAF"],
    difficulty: "Intermediário",
  },
  {
    id: "9",
    title: "Sensores de Motor - Tabela de Referência",
    description: "Referência rápida com valores nominais de resistência, tensão e frequência dos principais sensores de motor.",
    category: "eletronica",
    icon: Cpu,
    steps: [
      "Sensor de temperatura do líquido (NTC): 2.5kΩ a 20°C / 300Ω a 80°C",
      "Sensor de pressão do turbo (MAP): 0.5-4.5V proporcional à pressão",
      "Sensor de rotação (indutivo): 200-1000Ω, sinal AC variável",
      "Sensor de posição do acelerador (TPS): 0.5-4.5V linear",
      "Sensor de pressão do óleo: 0-5V, 0-10 bar",
      "Sensor NOx: comunicação CAN, verificar alimentação 12V",
    ],
    brands: ["Universal - Todas as marcas"],
    difficulty: "Básico",
  },
];

const difficultyColors: Record<string, string> = {
  "Básico": "bg-success/20 text-success border-success/30",
  "Intermediário": "bg-primary/20 text-primary border-primary/30",
  "Avançado": "bg-destructive/20 text-destructive border-destructive/30",
};

export default function BibliotecaTecnica() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [expandedGuide, setExpandedGuide] = useState<string | null>(null);
  const { hasAccess } = useSubscription();

  const filtered = techGuides.filter((guide) => {
    const matchesSearch =
      search === "" ||
      guide.title.toLowerCase().includes(search.toLowerCase()) ||
      guide.description.toLowerCase().includes(search.toLowerCase()) ||
      guide.brands.some((b) => b.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = activeCategory === "all" || guide.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="py-12 px-4 bg-gradient-steel text-center">
          <div className="container mx-auto">
            <Badge className="mb-4 bg-accent/10 text-accent border-accent/30 px-4 py-1 text-sm">
              <BookOpen className="w-4 h-4 mr-1" /> Módulo Técnico Profissional
            </Badge>
            <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
              Biblioteca <span className="text-gradient-industrial">Técnica</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Guias de diagnóstico, procedimentos passo a passo, tabelas de sensores e referência técnica profissional.
            </p>
          </div>
        </section>

        <PaywallOverlay requiredPlan="elite" hasAccess={hasAccess("elite")}>
          {/* Search & Filters */}
          <section className="py-6 px-4 border-b border-border">
            <div className="container mx-auto max-w-6xl">
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Buscar guias, procedimentos, sensores, marcas..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 bg-secondary/50 border-border h-12 text-base"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {techCategories.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <Button
                      key={cat.id}
                      variant={activeCategory === cat.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => setActiveCategory(cat.id)}
                      className={activeCategory === cat.id ? "bg-primary text-primary-foreground" : ""}
                    >
                      <Icon className="w-4 h-4 mr-1" />
                      {cat.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Guides Grid */}
          <section className="py-8 px-4">
            <div className="container mx-auto max-w-6xl">
              <p className="text-sm text-muted-foreground mb-6">
                {filtered.length} guia{filtered.length !== 1 ? "s" : ""} encontrado{filtered.length !== 1 ? "s" : ""}
              </p>
              <div className="grid gap-4">
                {filtered.map((guide) => {
                  const Icon = guide.icon;
                  const isExpanded = expandedGuide === guide.id;
                  return (
                    <div
                      key={guide.id}
                      className="industrial-card p-5 transition-all duration-300 hover:border-primary/40 cursor-pointer"
                      onClick={() => setExpandedGuide(isExpanded ? null : guide.id)}
                    >
                      <div className="flex items-start gap-4">
                        <div className="icon-container flex-shrink-0">
                          <Icon className="w-6 h-6 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h3 className="text-lg font-bold text-foreground">{guide.title}</h3>
                            <Badge variant="outline" className={`text-xs ${difficultyColors[guide.difficulty]}`}>
                              {guide.difficulty}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground text-sm mb-3">{guide.description}</p>
                          <div className="flex items-center gap-2 flex-wrap">
                            {guide.brands.map((brand) => (
                              <Badge key={brand} variant="secondary" className="text-xs bg-muted text-muted-foreground">
                                {brand}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <ChevronRight
                          className={`w-5 h-5 text-muted-foreground flex-shrink-0 transition-transform duration-200 ${isExpanded ? "rotate-90" : ""}`}
                        />
                      </div>

                      {/* Expanded Steps */}
                      {isExpanded && (
                        <div className="mt-5 pt-5 border-t border-border animate-fade-in">
                          <h4 className="text-sm font-bold text-primary mb-3 flex items-center gap-2">
                            <ListChecks className="w-4 h-4" />
                            Procedimento Passo a Passo
                          </h4>
                          <ol className="space-y-2">
                            {guide.steps.map((step, i) => (
                              <li key={i} className="flex items-start gap-3 text-sm text-foreground">
                                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center mt-0.5">
                                  {i + 1}
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  );
                })}

                {filtered.length === 0 && (
                  <div className="text-center py-16">
                    <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
                    <p className="text-muted-foreground">Nenhum guia encontrado para esta busca.</p>
                  </div>
                )}
              </div>
            </div>
          </section>
        </PaywallOverlay>
      </main>
      <Footer />
    </div>
  );
}
