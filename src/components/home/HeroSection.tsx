import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertTriangle, Cpu, Wrench, ArrowRight, Search, Camera, Zap } from "lucide-react";

export function HeroSection() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Detect if it looks like a fault code or symptom
      const isCode = /^[A-Z]{1,4}\d{3,5}/i.test(searchQuery.trim());
      if (isCode) {
        navigate(`/codigos-falha?q=${encodeURIComponent(searchQuery.trim())}`);
      } else {
        navigate(`/diagnostico?q=${encodeURIComponent(searchQuery.trim())}`);
      }
    }
  };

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
            <span className="text-sm font-medium text-primary">MecTech AI Ultra Diagnostic System</span>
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
          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Plataforma profissional de diagnóstico por códigos de erro e manutenção 
            preventiva com Inteligência Artificial avançada para máquinas pesadas, 
            agrícolas, caminhões e veículos leves.
          </p>

          {/* Universal Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8">
            <div className="relative flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Busque por código, sintoma, peça ou modelo..."
                  className="pl-12 h-14 text-base rounded-xl border-primary/30 bg-background/80 backdrop-blur shadow-lg focus-visible:ring-primary"
                />
              </div>
              <Button type="submit" variant="industrial" size="lg" className="h-14 px-6 rounded-xl">
                <Search className="w-5 h-5" />
              </Button>
            </div>
          </form>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
            <Link to="/codigos-falha">
              <Button variant="industrial" size="lg" className="gap-2 text-base px-6 py-5">
                <AlertTriangle className="w-5 h-5" />
                Código de Falha
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/diagnostico">
              <Button variant="steel" size="lg" className="gap-2 text-base px-6 py-5">
                <Wrench className="w-5 h-5" />
                Diagnóstico por Sintoma
              </Button>
            </Link>
            <Link to="/diagnostico">
              <Button variant="industrial-outline" size="lg" className="gap-2 text-base px-6 py-5">
                <Camera className="w-5 h-5" />
                Analisar Imagem
              </Button>
            </Link>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-success" />
              <span>+5.000 códigos SAE/OBD</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary" />
              <span>IA Diagnóstica Avançada</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-accent" />
              <span>J1939 / J1587 / OBD-II</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-warning" />
              <span>Offline + Premium</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
