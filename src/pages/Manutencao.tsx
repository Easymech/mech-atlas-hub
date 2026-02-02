import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useMaintenancePlans, MaintenancePlan } from "@/hooks/useMaintenancePlans";
import { useAuth } from "@/contexts/AuthContext";
import {
  Search,
  Wrench,
  Clock,
  Gauge,
  Calendar,
  ArrowRight,
  Loader2,
  ClipboardCheck,
  Settings,
} from "lucide-react";

export default function Manutencao() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchBrand, setSearchBrand] = useState("");
  const [searchModel, setSearchModel] = useState("");

  const { data: plans, isLoading } = useMaintenancePlans({
    brand: searchBrand || undefined,
    model: searchModel || undefined,
  });

  const groupedPlans = plans?.reduce((acc, plan) => {
    const key = `${plan.brand} ${plan.model}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(plan);
    return acc;
  }, {} as Record<string, MaintenancePlan[]>) || {};

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-12 px-4 bg-gradient-steel border-b border-border">
          <div className="container mx-auto text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
              <Wrench className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Manutenção <span className="text-gradient-industrial">Preventiva</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Planos de manutenção completos com intervalos, especificações de óleos e fluidos,
              tabelas de torque e checklists interativos.
            </p>
          </div>
        </section>

        {/* Search Section */}
        <section className="py-8 px-4 border-b border-border">
          <div className="container mx-auto">
            <div className="flex flex-col md:flex-row gap-4 max-w-2xl mx-auto">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  value={searchBrand}
                  onChange={(e) => setSearchBrand(e.target.value)}
                  placeholder="Marca (ex: Caterpillar, John Deere...)"
                  className="pl-10 h-12"
                />
              </div>
              <Input
                value={searchModel}
                onChange={(e) => setSearchModel(e.target.value)}
                placeholder="Modelo (ex: 320, D6...)"
                className="w-full md:w-[200px] h-12"
              />
            </div>
          </div>
        </section>

        {/* Plans Section */}
        <section className="py-8 px-4">
          <div className="container mx-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="ml-3 text-muted-foreground">Carregando planos...</span>
              </div>
            ) : Object.keys(groupedPlans).length > 0 ? (
              <div className="space-y-8">
                {Object.entries(groupedPlans).map(([machineKey, machinePlans]) => (
                  <div key={machineKey}>
                    <h2 className="text-xl font-bold text-foreground mb-4">{machineKey}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {machinePlans.map((plan) => (
                        <Card
                          key={plan.id}
                          className="group border-border hover:border-primary/50 transition-all cursor-pointer"
                          onClick={() => navigate(`/manutencao/${plan.id}`)}
                        >
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                                <Settings className="w-6 h-6 text-primary" />
                              </div>
                              <Badge variant="secondary">{plan.machine_type || "Máquina"}</Badge>
                            </div>
                            <CardTitle className="text-lg group-hover:text-primary transition-colors">
                              {plan.name}
                            </CardTitle>
                            <CardDescription>
                              {plan.brand} {plan.model}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                              {plan.interval_hours && (
                                <div className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  <span>{plan.interval_hours}h</span>
                                </div>
                              )}
                              {plan.interval_km && (
                                <div className="flex items-center gap-1">
                                  <Gauge className="w-4 h-4" />
                                  <span>{plan.interval_km.toLocaleString()} km</span>
                                </div>
                              )}
                              {plan.interval_months && (
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  <span>{plan.interval_months} meses</span>
                                </div>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              className="w-full mt-4 group-hover:bg-primary/10"
                            >
                              Ver detalhes
                              <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <ClipboardCheck className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {searchBrand || searchModel
                    ? "Nenhum plano encontrado"
                    : "Busque um plano de manutenção"}
                </h3>
                <p className="text-muted-foreground mb-6">
                  {searchBrand || searchModel
                    ? "Tente buscar por outra marca ou modelo."
                    : "Digite a marca e modelo para encontrar planos de manutenção."}
                </p>
                {!user && (
                  <p className="text-sm text-muted-foreground">
                    💡 Faça login para salvar checklists personalizados da sua máquina.
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
