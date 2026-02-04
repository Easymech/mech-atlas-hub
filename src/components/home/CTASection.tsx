import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Zap, ArrowRight } from "lucide-react";

export function CTASection() {
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <div className="relative rounded-2xl overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-accent/10" />
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `radial-gradient(circle at 20% 50%, hsl(var(--primary) / 0.3) 0%, transparent 50%)`,
            }}
          />

          <div className="relative z-10 p-8 md:p-12 lg:p-16 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Zap className="w-8 h-8 text-primary" />
            </div>

            <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-4">
              Tem um código de erro no painel?
            </h2>

            <p className="text-muted-foreground max-w-xl mx-auto mb-8">
              Digite o código e descubra instantaneamente o significado, causas prováveis e soluções recomendadas.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/codigos-falha">
                <Button variant="industrial" size="lg" className="gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Consultar Agora
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>

            {/* Feature Tags */}
            <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
              {["P0xxx", "SPN/FMI", "MID", "CAT", "Komatsu", "Volvo", "JCB", "John Deere"].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 text-xs font-medium rounded-full bg-muted text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
