import { useState } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import {
  History,
  AlertTriangle,
  Wrench,
  ClipboardList,
  Download,
  TrendingUp,
  Calendar,
  User,
  BarChart3,
  FileText,
} from "lucide-react";

export default function Historico() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4">
          <Card className="max-w-md w-full text-center">
            <CardContent className="pt-8 pb-6">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground mb-2">
                Faça login para acessar
              </h2>
              <p className="text-muted-foreground mb-6">
                O histórico de diagnósticos e relatórios está disponível para usuários logados.
              </p>
              <Link to="/login">
                <Button variant="industrial" className="w-full">
                  Entrar na conta
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Header */}
        <section className="py-8 px-4 bg-gradient-steel border-b border-border">
          <div className="container mx-auto">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <History className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                  Histórico & Relatórios
                </h1>
                <p className="text-muted-foreground">
                  Acompanhe seus diagnósticos e análises de manutenção
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Dashboard Grid */}
        <section className="py-8 px-4">
          <div className="container mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Card className="border-border bg-card/50">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-2">
                    <AlertTriangle className="w-8 h-8 text-destructive" />
                    <Badge variant="outline">Este mês</Badge>
                  </div>
                  <div className="text-3xl font-bold text-foreground">0</div>
                  <p className="text-sm text-muted-foreground">Códigos Consultados</p>
                </CardContent>
              </Card>

              <Card className="border-border bg-card/50">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-2">
                    <Wrench className="w-8 h-8 text-primary" />
                    <Badge variant="outline">Este mês</Badge>
                  </div>
                  <div className="text-3xl font-bold text-foreground">0</div>
                  <p className="text-sm text-muted-foreground">Diagnósticos IA</p>
                </CardContent>
              </Card>

              <Card className="border-border bg-card/50">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-2">
                    <ClipboardList className="w-8 h-8 text-accent" />
                    <Badge variant="outline">Este mês</Badge>
                  </div>
                  <div className="text-3xl font-bold text-foreground">0</div>
                  <p className="text-sm text-muted-foreground">Manutenções Realizadas</p>
                </CardContent>
              </Card>

              <Card className="border-border bg-card/50">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-2">
                    <TrendingUp className="w-8 h-8 text-success" />
                    <Badge className="bg-success/10 text-success">+0%</Badge>
                  </div>
                  <div className="text-3xl font-bold text-foreground">0</div>
                  <p className="text-sm text-muted-foreground">Problemas Resolvidos</p>
                </CardContent>
              </Card>
            </div>

            {/* Empty State */}
            <Card className="border-border bg-card/50">
              <CardContent className="py-16 text-center">
                <BarChart3 className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  Nenhum registro ainda
                </h3>
                <p className="text-muted-foreground max-w-md mx-auto mb-6">
                  Comece a usar a plataforma para ver seu histórico de diagnósticos, 
                  códigos consultados e relatórios de manutenção aqui.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link to="/codigos-falha">
                    <Button variant="industrial" className="gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      Consultar Código
                    </Button>
                  </Link>
                  <Link to="/diagnostico">
                    <Button variant="steel" className="gap-2">
                      <Wrench className="w-4 h-4" />
                      Iniciar Diagnóstico
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Future Features Preview */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-border bg-card/30 border-dashed">
                <CardContent className="pt-6 text-center">
                  <FileText className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
                  <h4 className="font-medium text-muted-foreground mb-1">
                    Relatórios PDF
                  </h4>
                  <p className="text-xs text-muted-foreground/70">
                    Exporte diagnósticos em PDF
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border bg-card/30 border-dashed">
                <CardContent className="pt-6 text-center">
                  <BarChart3 className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
                  <h4 className="font-medium text-muted-foreground mb-1">
                    Gráficos de Falhas
                  </h4>
                  <p className="text-xs text-muted-foreground/70">
                    Análise de recorrência
                  </p>
                </CardContent>
              </Card>

              <Card className="border-border bg-card/30 border-dashed">
                <CardContent className="pt-6 text-center">
                  <Calendar className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
                  <h4 className="font-medium text-muted-foreground mb-1">
                    Alertas Programados
                  </h4>
                  <p className="text-xs text-muted-foreground/70">
                    Lembretes de manutenção
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
