import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useMaintenancePlan,
  useMaintenanceItems,
  useCompletedItems,
  useToggleChecklistItem,
  useCreateChecklist,
} from "@/hooks/useMaintenancePlans";
import { useAuth } from "@/contexts/AuthContext";
import {
  ArrowLeft,
  Wrench,
  Clock,
  Gauge,
  Calendar,
  Loader2,
  CheckCircle,
  ClipboardList,
  Download,
  Plus,
} from "lucide-react";
import { toast } from "sonner";

export default function ManutencaoDetalhe() {
  const { planId } = useParams<{ planId: string }>();
  const { user } = useAuth();
  const [activeChecklistId, setActiveChecklistId] = useState<string | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [machineIdentifier, setMachineIdentifier] = useState("");
  const [currentHours, setCurrentHours] = useState("");
  const [currentKm, setCurrentKm] = useState("");

  const { data: plan, isLoading: isLoadingPlan } = useMaintenancePlan(planId || "");
  const { data: items, isLoading: isLoadingItems } = useMaintenanceItems(planId || "");
  const { data: completedItems } = useCompletedItems(activeChecklistId || "");
  const toggleItem = useToggleChecklistItem();
  const createChecklist = useCreateChecklist();

  const handleCreateChecklist = async () => {
    if (!planId) return;
    
    try {
      const result = await createChecklist.mutateAsync({
        planId,
        machineIdentifier: machineIdentifier || undefined,
        currentHours: currentHours ? parseInt(currentHours) : undefined,
        currentKm: currentKm ? parseInt(currentKm) : undefined,
      });
      
      setActiveChecklistId(result.id);
      setIsCreateDialogOpen(false);
      setMachineIdentifier("");
      setCurrentHours("");
      setCurrentKm("");
      toast.success("Checklist criado com sucesso!");
    } catch (error) {
      toast.error("Erro ao criar checklist");
    }
  };

  const handleToggleItem = (itemId: string) => {
    if (!activeChecklistId) {
      toast.error("Crie um checklist primeiro para marcar os itens");
      return;
    }

    const isCompleted = completedItems?.includes(itemId) || false;
    toggleItem.mutate({ checklistId: activeChecklistId, itemId, isCompleted });
  };

  const groupedItems = items?.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, typeof items>) || {};

  const completedCount = completedItems?.length || 0;
  const totalCount = items?.length || 0;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  if (isLoadingPlan || isLoadingItems) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center px-4">
          <h2 className="text-2xl font-bold mb-4">Plano não encontrado</h2>
          <Link to="/manutencao">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-8 px-4 bg-gradient-steel border-b border-border">
          <div className="container mx-auto">
            <Link
              to="/manutencao"
              className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Voltar para planos
            </Link>

            <div className="flex flex-col lg:flex-row lg:items-start gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Wrench className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-foreground">{plan.name}</h1>
                    <p className="text-muted-foreground">
                      {plan.brand} {plan.model}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 mt-4">
                  {plan.interval_hours && (
                    <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                      <Clock className="w-4 h-4" />
                      A cada {plan.interval_hours} horas
                    </Badge>
                  )}
                  {plan.interval_km && (
                    <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                      <Gauge className="w-4 h-4" />
                      A cada {plan.interval_km.toLocaleString()} km
                    </Badge>
                  )}
                  {plan.interval_months && (
                    <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                      <Calendar className="w-4 h-4" />
                      A cada {plan.interval_months} meses
                    </Badge>
                  )}
                </div>
              </div>

              {user && (
                <div className="flex-shrink-0">
                  <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                    <DialogTrigger asChild>
                      <Button variant="industrial">
                        <Plus className="w-4 h-4 mr-2" />
                        Criar Checklist
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Criar Checklist de Manutenção</DialogTitle>
                        <DialogDescription>
                          Crie um checklist personalizado para acompanhar a manutenção da sua máquina.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div>
                          <Label htmlFor="machine">Identificador da máquina (opcional)</Label>
                          <Input
                            id="machine"
                            value={machineIdentifier}
                            onChange={(e) => setMachineIdentifier(e.target.value)}
                            placeholder="Ex: Escavadeira #03, Placa ABC-1234"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="hours">Horímetro atual</Label>
                            <Input
                              id="hours"
                              type="number"
                              value={currentHours}
                              onChange={(e) => setCurrentHours(e.target.value)}
                              placeholder="Ex: 5000"
                            />
                          </div>
                          <div>
                            <Label htmlFor="km">Km atual</Label>
                            <Input
                              id="km"
                              type="number"
                              value={currentKm}
                              onChange={(e) => setCurrentKm(e.target.value)}
                              placeholder="Ex: 150000"
                            />
                          </div>
                        </div>
                      </div>
                      <Button onClick={handleCreateChecklist} disabled={createChecklist.isPending}>
                        {createChecklist.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Criar Checklist
                      </Button>
                    </DialogContent>
                  </Dialog>
                </div>
              )}
            </div>

            {/* Progress */}
            {activeChecklistId && (
              <div className="mt-6 p-4 bg-card rounded-lg border border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">
                    Progresso do checklist
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {completedCount}/{totalCount} itens
                  </span>
                </div>
                <Progress value={progress} className="h-2" />
                {progress === 100 && (
                  <p className="text-sm text-green-500 mt-2 flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" />
                    Manutenção concluída!
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Items Section */}
        <section className="py-8 px-4">
          <div className="container mx-auto">
            {Object.entries(groupedItems).length > 0 ? (
              <div className="space-y-6">
                {Object.entries(groupedItems).map(([category, categoryItems]) => (
                  <Card key={category} className="border-border">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <ClipboardList className="w-5 h-5 text-primary" />
                        {category}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {categoryItems?.map((item) => {
                          const isCompleted = completedItems?.includes(item.id) || false;
                          return (
                            <div
                              key={item.id}
                              className={`flex items-start gap-4 p-4 rounded-lg border transition-colors ${
                                isCompleted
                                  ? "bg-green-500/10 border-green-500/30"
                                  : "bg-muted/30 border-border hover:border-primary/30"
                              }`}
                            >
                              {activeChecklistId && (
                                <Checkbox
                                  checked={isCompleted}
                                  onCheckedChange={() => handleToggleItem(item.id)}
                                  className="mt-1"
                                />
                              )}
                              <div className="flex-1 min-w-0">
                                <p className={`font-medium ${isCompleted ? "line-through text-muted-foreground" : "text-foreground"}`}>
                                  {item.item_name}
                                </p>
                                {item.description && (
                                  <p className="text-sm text-muted-foreground mt-1">
                                    {item.description}
                                  </p>
                                )}
                                <div className="flex flex-wrap gap-3 mt-2 text-xs">
                                  {item.part_number && (
                                    <span className="text-muted-foreground">
                                      Código: <span className="font-mono">{item.part_number}</span>
                                    </span>
                                  )}
                                  {item.quantity && (
                                    <span className="text-muted-foreground">
                                      Qtd: {item.quantity}
                                    </span>
                                  )}
                                  {item.torque_value && (
                                    <span className="text-muted-foreground">
                                      Torque: <span className="font-medium text-primary">{item.torque_value}</span>
                                    </span>
                                  )}
                                </div>
                                {item.specifications && (
                                  <p className="text-xs text-muted-foreground mt-2 p-2 bg-muted rounded">
                                    📋 {item.specifications}
                                  </p>
                                )}
                        {item.notes && (
                          <p className="text-xs text-primary mt-2">
                            ⚠️ {item.notes}
                          </p>
                        )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <ClipboardList className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  Nenhum item de manutenção
                </h3>
                <p className="text-muted-foreground">
                  Este plano ainda não possui itens de manutenção cadastrados.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
