import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Cpu, Wrench, ArrowRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative py-20 lg:py-32 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-steel" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `radial-gradient(circle at 30% 20%, hsl(var(--primary) / 0.15) 0%, transparent 50%),
                           radial-gradient(circle at 70% 80%, hsl(var(--accent) / 0.1) 0%, transparent 50%)`,
        }}
      />
      
      {/* Grid Pattern */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `linear-gradient(hsl(var(--primary)) 1px, transparent 1px),
                           linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)`,
          backgroundSize: "50px 50px",
        }}
      />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
            <Cpu className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">Diagnóstico Inteligente com IA</span>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
            <span className="text-gradient-industrial">Mectechpro</span>
            <br />
            <span className="text-foreground/90">Diagnóstico Inteligente.</span>
            <br />
            <span className="text-foreground/90">Manutenção Precisa.</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Plataforma profissional de diagnóstico por códigos de erro e manutenção 
            preventiva com Inteligência Artificial avançada para máquinas pesadas, 
            agrícolas, caminhões e veículos leves.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Link to="/codigos-falha">
              <Button variant="industrial" size="lg" className="gap-2 text-lg px-8 py-6">
                <AlertTriangle className="w-5 h-5" />
                Consultar Código de Falha
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/diagnostico">
              <Button variant="steel" size="lg" className="gap-2 text-lg px-8 py-6">
                <Wrench className="w-5 h-5" />
                Diagnóstico por IA
              </Button>
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success" />
              <span>+45.000 códigos de erro</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span>IA Diagnóstica Avançada</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-accent" />
              <span>Todas as marcas</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
