import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { StatsCard } from "@/components/StatsCard";
import {
  Star,
  Package,
  FileText,
  BookOpen,
  ArrowRight,
  FileCheck,
  Wrench,
  Users,
  TrendingUp,
} from "lucide-react";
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

export function HeroSection() {
  return (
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
  );
}
