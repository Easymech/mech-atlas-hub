import { Link } from "react-router-dom";
import { Cpu, Mail, Phone, MapPin, Facebook, Instagram, Youtube, Linkedin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Cpu className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <span className="font-bold text-xl text-foreground">MecTech</span>
                <span className="text-primary font-bold text-xl">Pro</span>
              </div>
            </Link>
            <p className="text-sm text-muted-foreground">
              Diagnóstico Inteligente. Manutenção Precisa. Reparos Profissionais.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Youtube className="w-4 h-4" />
              </a>
              <a href="#" className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Recursos */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Recursos</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/codigos-falha" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Códigos de Falha
                </Link>
              </li>
              <li>
                <Link to="/diagnostico" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Diagnóstico por IA
                </Link>
              </li>
              <li>
                <Link to="/manutencao" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Planos de Manutenção
                </Link>
              </li>
              <li>
                <Link to="/historico" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Histórico e Relatórios
                </Link>
              </li>
            </ul>
          </div>

          {/* Segmentos */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Segmentos</h4>
            <ul className="space-y-2">
              <li className="text-sm text-muted-foreground">Máquinas Agrícolas</li>
              <li className="text-sm text-muted-foreground">Máquinas Pesadas</li>
              <li className="text-sm text-muted-foreground">Caminhões</li>
              <li className="text-sm text-muted-foreground">Veículos Leves</li>
              <li className="text-sm text-muted-foreground">Motores Diesel</li>
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Contato</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="w-4 h-4 text-primary" />
                Easymechanics@hotmail.com
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="w-4 h-4 text-primary" />
                (11) 9999-9999
              </li>
              <li className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4 text-primary mt-0.5" />
                São Paulo, SP - Brasil
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 pt-6 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            © 2026 MecTechPro. Todos os direitos reservados.
          </p>
          <div className="flex gap-4 text-sm">
            <Link to="/termos" className="text-muted-foreground hover:text-primary">Termos de Uso</Link>
            <Link to="/privacidade" className="text-muted-foreground hover:text-primary">Política de Privacidade</Link>
          </div>
          <p className="text-sm text-muted-foreground">
            Feito com 💛 para mecânicos profissionais
          </p>
        </div>
      </div>
    </footer>
  );
}
