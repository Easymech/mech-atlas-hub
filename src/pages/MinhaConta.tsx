import { useState } from "react";
import { Navigate } from "react-router-dom";
import { User, Heart, History, LogOut, Trash2, Search, FileText, Loader2, CreditCard, ShieldCheck } from "lucide-react";
import { SubscriptionCard } from "@/components/account/SubscriptionCard";
import { ChangePasswordCard } from "@/components/account/ChangePasswordCard";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";
import { useSearchHistory } from "@/hooks/useSearchHistory";
import { useToast } from "@/hooks/use-toast";

export default function MinhaConta() {
  const { user, isLoading: authLoading, signOut } = useAuth();
  const { favorites, isLoading: favoritesLoading, removeFavorite } = useFavorites();
  const { history, isLoading: historyLoading, deleteHistoryItem, clearHistory } = useSearchHistory();
  const { toast } = useToast();
  const [isSigningOut, setIsSigningOut] = useState(false);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut();
    toast({
      title: "Até logo!",
      description: "Você saiu da sua conta.",
    });
  };

  const handleRemoveFavorite = async (contentType: string, contentId: string) => {
    await removeFavorite(contentType, contentId);
  };

  const getContentTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      diagram: "Diagrama",
      manual: "Manual",
      catalog: "Catálogo",
      procedure: "Procedimento",
    };
    return labels[type] || type;
  };

  const getContentTypeVariant = (type: string) => {
    const variants: Record<string, "default" | "secondary" | "outline" | "destructive" | "success" | "warning"> = {
      diagram: "default",
      manual: "secondary",
      catalog: "warning",
      procedure: "success",
    };
    return variants[type] || "default";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Profile Header */}
        <div className="bg-card border border-border rounded-xl p-6 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <User className="w-8 h-8 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">
                  {user.user_metadata?.full_name || "Usuário"}
                </h1>
                <p className="text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <Button
              variant="steel"
              onClick={handleSignOut}
              disabled={isSigningOut}
            >
              {isSigningOut ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <LogOut className="w-4 h-4 mr-2" />
              )}
              Sair
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="subscription" className="space-y-6">
          <TabsList className="bg-muted flex-wrap h-auto">
            <TabsTrigger value="subscription" className="gap-2">
              <CreditCard className="w-4 h-4" />
              Assinatura
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-2">
              <ShieldCheck className="w-4 h-4" />
              Segurança
            </TabsTrigger>
            <TabsTrigger value="favorites" className="gap-2">
              <Heart className="w-4 h-4" />
              Favoritos
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="w-4 h-4" />
              Histórico de Buscas
            </TabsTrigger>
          </TabsList>

          <TabsContent value="subscription">
            <SubscriptionCard />
          </TabsContent>

          <TabsContent value="security">
            <ChangePasswordCard />
          </TabsContent>

          {/* Favorites Tab */}
          <TabsContent value="favorites">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-primary" />
                  Meus Favoritos
                </CardTitle>
                <CardDescription>
                  Documentos e diagramas salvos para acesso rápido
                </CardDescription>
              </CardHeader>
              <CardContent>
                {favoritesLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                  </div>
                ) : favorites.length === 0 ? (
                  <div className="text-center py-12">
                    <Heart className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      Nenhum favorito ainda
                    </h3>
                    <p className="text-muted-foreground">
                      Salve diagramas, manuais e catálogos para acessar rapidamente depois.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {favorites.map((favorite) => (
                      <div
                        key={favorite.id}
                        className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border hover:bg-secondary transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                            <FileText className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-medium text-foreground">{favorite.content_title}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant={getContentTypeVariant(favorite.content_type)}>
                                {getContentTypeLabel(favorite.content_type)}
                              </Badge>
                              {favorite.content_description && (
                                <span className="text-sm text-muted-foreground">
                                  {favorite.content_description}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveFavorite(favorite.content_type, favorite.content_id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Search History Tab */}
          <TabsContent value="history">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <History className="w-5 h-5 text-primary" />
                      Histórico de Buscas
                    </CardTitle>
                    <CardDescription>
                      Suas buscas recentes na plataforma
                    </CardDescription>
                  </div>
                  {history.length > 0 && (
                    <Button variant="ghost" size="sm" onClick={clearHistory}>
                      Limpar tudo
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {historyLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                  </div>
                ) : history.length === 0 ? (
                  <div className="text-center py-12">
                    <Search className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      Nenhuma busca ainda
                    </h3>
                    <p className="text-muted-foreground">
                      Seu histórico de buscas aparecerá aqui.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border hover:bg-secondary transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                            <Search className="w-5 h-5 text-muted-foreground" />
                          </div>
                          <div>
                            <h4 className="font-medium text-foreground">{item.search_term}</h4>
                            {item.filters && Object.keys(item.filters).length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {Object.entries(item.filters).map(([key, value]) =>
                                  value ? (
                                    <Badge key={key} variant="outline" className="text-xs">
                                      {value}
                                    </Badge>
                                  ) : null
                                )}
                              </div>
                            )}
                            <p className="text-xs text-muted-foreground mt-1">
                              {new Date(item.created_at).toLocaleDateString("pt-BR", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteHistoryItem(item.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}
