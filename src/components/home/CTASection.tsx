import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function CTASection() {
  return (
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
              <Link to="/cadastro">
                <Button variant="industrial" size="xl">
                  Criar conta gratuita
                </Button>
              </Link>
              <Button variant="industrial-outline" size="lg">
                Conhecer planos
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
