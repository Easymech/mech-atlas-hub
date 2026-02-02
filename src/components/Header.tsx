import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Wrench, User, Heart, Bell, LogOut, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isLoading } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Wrench className="w-6 h-6 text-primary-foreground" />
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-xl text-foreground">MecTech</span>
              <span className="text-primary font-bold text-xl">Pro</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-sm font-medium text-foreground hover:text-primary transition-colors">
              Início
            </Link>
            <Link to="/diagramas" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Diagramas
            </Link>
            <Link to="/catalogos" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Catálogos
            </Link>
            <Link to="/manuais" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Manuais
            </Link>
            <Link to="/codigos-falha" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Códigos de Falha
            </Link>
            <Link to="/manutencao" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Manutenção
            </Link>
            <Link to="/diagnostico" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
              Diagnóstico IA
            </Link>
            <Link to="/busca" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
              <Search className="w-4 h-4" />
              Busca
            </Link>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2">
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            ) : user ? (
              <>
                <Link to="/minha-conta">
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                    <Heart className="w-5 h-5" />
                  </Button>
                </Link>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                  <Bell className="w-5 h-5" />
                </Button>
                <Link to="/minha-conta">
                  <Button variant="industrial" size="sm" className="ml-2">
                    <User className="w-4 h-4 mr-2" />
                    Minha Conta
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="steel" size="sm" className="ml-2">
                    <User className="w-4 h-4 mr-2" />
                    Entrar
                  </Button>
                </Link>
                <Link to="/cadastro">
                  <Button variant="industrial" size="sm">
                    Cadastrar
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border animate-fade-in">
            <nav className="flex flex-col gap-2">
              <Link
                to="/"
                className="px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary rounded-md"
                onClick={() => setMobileMenuOpen(false)}
              >
                Início
              </Link>
              <Link
                to="/diagramas"
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary rounded-md"
                onClick={() => setMobileMenuOpen(false)}
              >
                Diagramas
              </Link>
              <Link
                to="/catalogos"
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary rounded-md"
                onClick={() => setMobileMenuOpen(false)}
              >
                Catálogos
              </Link>
              <Link
                to="/manuais"
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary rounded-md"
                onClick={() => setMobileMenuOpen(false)}
              >
                Manuais
              </Link>
              <Link
                to="/codigos-falha"
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary rounded-md"
                onClick={() => setMobileMenuOpen(false)}
              >
                Códigos de Falha
              </Link>
              <Link
                to="/manutencao"
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary rounded-md"
                onClick={() => setMobileMenuOpen(false)}
              >
                Manutenção
              </Link>
              <Link
                to="/diagnostico"
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary rounded-md"
                onClick={() => setMobileMenuOpen(false)}
              >
                Diagnóstico IA
              </Link>
              <Link
                to="/busca"
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary rounded-md flex items-center gap-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Search className="w-4 h-4" />
                Busca
              </Link>
              <div className="flex gap-2 px-4 pt-4 mt-2 border-t border-border">
                {user ? (
                  <Link to="/minha-conta" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="industrial" size="sm" className="w-full">
                      <User className="w-4 h-4 mr-2" />
                      Minha Conta
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="steel" size="sm" className="w-full">
                        <User className="w-4 h-4 mr-2" />
                        Entrar
                      </Button>
                    </Link>
                    <Link to="/cadastro" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="industrial" size="sm" className="w-full">
                        Cadastrar
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
