import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Cpu, User, History, Bell, Loader2, AlertTriangle, Wrench, Crown, HardDriveDownload, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/hooks/useSubscription";
import { OfflineIndicator } from "@/components/offline/OfflineIndicator";

const navItems = [
  { path: "/", label: "Dashboard", icon: Cpu },
  { path: "/codigos-falha", label: "Códigos de Falha", icon: AlertTriangle },
  { path: "/sintomas", label: "Sintomas", icon: Stethoscope },
  { path: "/diagnostico", label: "Diagnóstico IA", icon: Wrench },
  { path: "/historico", label: "Histórico", icon: History },
  { path: "/offline", label: "Offline", icon: HardDriveDownload, Stethoscope },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isLoading } = useAuth();
  const { isFree } = useSubscription();
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Cpu className="w-6 h-6 text-primary-foreground" />
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-xl text-foreground">MecTech</span>
              <span className="text-primary font-bold text-xl">Pro</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive(item.path)
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2">
            <OfflineIndicator />
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            ) : user ? (
              <>
                {user && isFree && (
                  <Link to="/planos">
                    <Button size="sm" className="bg-gradient-to-r from-primary to-accent text-primary-foreground font-bold">
                      <Crown className="w-4 h-4 mr-1" />
                      Upgrade
                    </Button>
                  </Link>
                )}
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
          <div className="flex items-center gap-2 md:hidden">
            <OfflineIndicator />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border animate-fade-in">
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-colors ${
                    isActive(item.path)
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              ))}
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
