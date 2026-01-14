import {
  Zap,
  Droplets,
  Settings,
  Cog,
  Wind,
  Cpu,
  FileText,
  BookOpen,
  ClipboardList,
  AlertTriangle,
  Ruler,
  Package,
  Users,
  FileCheck,
  Wrench,
  TrendingUp,
  ChevronRight,
  Star,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CategoryCard } from "@/components/CategoryCard";
import { ContentCard } from "@/components/ContentCard";
import { StatsCard } from "@/components/StatsCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import heroImage from "@/assets/hero-machinery.jpg";

const mainCategories = [
  {
    icon: Package,
    title: "Catálogos de Peças",
    description: "Catálogos completos com peças, códigos e especificações técnicas",
    path: "/catalogos",
    count: "8.200+",
    iconColor: "hsl(45, 100%, 50%)",
  },
  {
    icon: FileText,
    title: "Diagramas Técnicos",
    description: "Diagramas elétricos, hidráulicos e mecânicos detalhados",
    path: "/diagramas",
    count: "12.500+",
    iconColor: "hsl(185, 100%, 50%)",
  },
  {
    icon: BookOpen,
    title: "Manuais Técnicos",
    description: "Manuais de serviço, manutenção e operação completos",
    path: "/manuais",
    count: "5.800+",
    iconColor: "hsl(142, 71%, 45%)",
  },
];

const categories = [
  {
    icon: Zap,
    title: "Diagramas Elétricos",
    description: "Esquemas completos de sistemas elétricos e eletrônicos",
    iconColor: "hsl(185, 100%, 50%)",
  },
  {
    icon: Droplets,
    title: "Sistema Hidráulico",
    description: "Circuitos hidráulicos, válvulas e cilindros",
    iconColor: "hsl(210, 100%, 50%)",
  },
  {
    icon: Settings,
    title: "Motor",
    description: "Diagramas de motor, injeção e alimentação",
    iconColor: "hsl(45, 100%, 50%)",
  },
  {
    icon: Cog,
    title: "Transmissão",
    description: "Caixa de câmbio, eixos e diferenciais",
    iconColor: "hsl(25, 100%, 50%)",
  },
  {
    icon: Wind,
    title: "Sistema Pneumático",
    description: "Freios a ar, suspensão pneumática",
    iconColor: "hsl(142, 71%, 45%)",
  },
  {
    icon: Cpu,
    title: "Eletrônica Embarcada",
    description: "ECUs, sensores e atuadores",
    iconColor: "hsl(280, 100%, 60%)",
  },
];

const featuredContent = [
  {
    title: "Diagrama Elétrico Completo - Sistema de Injeção",
    category: "Sistema Elétrico",
    brand: "Caterpillar",
    model: "320D",
    type: "diagram" as const,
    views: 15420,
    isFavorite: true,
  },
  {
    title: "Manual de Manutenção - Bomba Hidráulica Principal",
    category: "Sistema Hidráulico",
    brand: "Komatsu",
    model: "PC200-8",
    type: "manual" as const,
    views: 12350,
  },
  {
    title: "Catálogo de Peças - Trem de Força",
    category: "Transmissão",
    brand: "Volvo",
    model: "L120H",
    type: "catalog" as const,
    views: 8920,
  },
  {
    title: "Procedimento de Diagnóstico - Códigos de Falha Motor",
    category: "Diagnóstico",
    brand: "John Deere",
    model: "6130R",
    type: "procedure" as const,
    views: 10540,
    isFavorite: true,
  },
];

const quickAccess = [
  { icon: FileText, label: "Diagramas Elétricos", count: "12.500+" },
  { icon: Package, label: "Catálogos de Peças", count: "8.200+" },
  { icon: BookOpen, label: "Manuais Técnicos", count: "5.800+" },
  { icon: AlertTriangle, label: "Códigos de Erro", count: "45.000+" },
  { icon: Ruler, label: "Dados de Torque", count: "32.000+" },
  { icon: ClipboardList, label: "Procedimentos", count: "6.400+" },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background scrollbar-industrial">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Workshop industrial"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
          <div className="absolute inset-0 bg-hero-pattern" />
        </div>

        <div className="relative container mx-auto px-4 py-20 lg:py-32">
          <div className="max-w-4xl mx-auto text-center mb-12">
            {/* Badge */}
            <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
              <Star className="w-3 h-3 mr-1 fill-primary" />
              Plataforma #1 em Mecânica Profissional
            </Badge>

            {/* Title */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
              Tudo sobre{" "}
              <span className="text-gradient-industrial">Mecânica Automotiva</span>
              <br />e Máquinas Pesadas
            </h1>

            {/* Subtitle */}
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Diagramas elétricos, catálogos de peças, manuais técnicos e procedimentos 
              de diagnóstico para escavadeiras, tratores, caminhões e automóveis.
            </p>

            {/* Main Category Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
              {mainCategories.map((category) => (
                <Link
                  key={category.title}
                  to={category.path}
                  className="group relative overflow-hidden rounded-xl bg-card/80 backdrop-blur-sm border border-border hover:border-primary/50 p-6 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-1"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative">
                    <div
                      className="w-14 h-14 rounded-lg flex items-center justify-center mb-4 mx-auto"
                      style={{ backgroundColor: `${category.iconColor}20` }}
                    >
                      <category.icon
                        className="w-7 h-7"
                        style={{ color: category.iconColor }}
                      />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      {category.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {category.description}
                    </p>
                    <div className="flex items-center justify-center gap-2 text-primary font-medium text-sm">
                      <span>{category.count} documentos</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Quick Stats */}
            <div className="mt-12 flex flex-wrap justify-center gap-8 lg:gap-16">
              <StatsCard icon={FileCheck} value="50.000+" label="Documentos Técnicos" />
              <StatsCard icon={Wrench} value="120+" label="Marcas Cobertas" />
              <StatsCard icon={Users} value="25.000+" label="Mecânicos Ativos" />
              <StatsCard icon={TrendingUp} value="98%" label="Satisfação" />
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access */}
      <section className="py-12 border-y border-border bg-card/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {quickAccess.map((item) => (
              <button
                key={item.label}
                className="flex flex-col items-center p-4 rounded-lg bg-secondary/50 hover:bg-secondary border border-transparent hover:border-primary/30 transition-all duration-200 group"
              >
                <item.icon className="w-6 h-6 text-primary mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium text-foreground text-center">{item.label}</span>
                <span className="text-xs text-muted-foreground mt-1">{item.count}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 lg:py-20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-foreground mb-2">
                Explore por Sistema
              </h2>
              <p className="text-muted-foreground">
                Navegue pelos principais sistemas de máquinas e veículos
              </p>
            </div>
            <Button variant="ghost" className="hidden sm:flex">
              Ver todos
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category) => (
              <CategoryCard
                key={category.title}
                icon={category.icon}
                title={category.title}
                description={category.description}
                iconColor={category.iconColor}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Content */}
      <section className="py-16 lg:py-20 bg-gradient-to-b from-transparent via-muted/30 to-transparent">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-foreground mb-2">
                Conteúdo em Destaque
              </h2>
              <p className="text-muted-foreground">
                Os documentos mais acessados pela comunidade
              </p>
            </div>
            <Button variant="ghost" className="hidden sm:flex">
              Ver mais
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredContent.map((content, index) => (
              <ContentCard
                key={index}
                title={content.title}
                category={content.category}
                brand={content.brand}
                model={content.model}
                type={content.type}
                views={content.views}
                isFavorite={content.isFavorite}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-card via-muted to-card border border-border p-8 lg:p-12">
            {/* Glow Effect */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
            
            <div className="relative text-center max-w-2xl mx-auto">
              <h2 className="text-2xl lg:text-4xl font-bold text-foreground mb-4">
                Pronto para acelerar seus diagnósticos?
              </h2>
              <p className="text-muted-foreground mb-8">
                Junte-se a milhares de mecânicos profissionais que já utilizam nossa plataforma 
                para resolver problemas com mais rapidez e precisão.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button variant="industrial" size="xl">
                  Criar conta gratuita
                </Button>
                <Button variant="industrial-outline" size="lg">
                  Conhecer planos
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Brands Section */}
      <section className="py-12 border-t border-border">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm text-muted-foreground mb-8">
            Documentação técnica de mais de 120 fabricantes
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-12 opacity-60">
            {["Caterpillar", "Komatsu", "Volvo", "John Deere", "Case", "New Holland", "JCB", "Hitachi"].map((brand) => (
              <span key={brand} className="text-lg font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
