import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { useFavorites } from "@/hooks/useFavorites";
import { Content } from "@/hooks/useContents";
import {
  ArrowLeft,
  Star,
  Eye,
  Calendar,
  Download,
  Share2,
  FileText,
  Loader2,
  Zap,
  Cog,
  Droplets,
  CircuitBoard,
} from "lucide-react";
import { useRelatedContents } from "@/hooks/useRelatedContents";
import { RelatedContents } from "@/components/RelatedContents";
import { getContentImage } from "@/lib/imageHelper";

const typeLabels: Record<string, { label: string; color: string }> = {
  diagram: { label: "Diagrama", color: "hsl(185, 100%, 50%)" },
  manual: { label: "Manual", color: "hsl(45, 100%, 50%)" },
  catalog: { label: "Catálogo", color: "hsl(142, 71%, 45%)" },
};

const systemIcons: Record<string, React.ReactNode> = {
  "Elétrico": <Zap className="w-5 h-5" />,
  "Motor": <Cog className="w-5 h-5" />,
  "Hidráulico": <Droplets className="w-5 h-5" />,
  "Transmissão": <CircuitBoard className="w-5 h-5" />,
};

export default function ConteudoDetalhes() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { isFavorite, addFavorite, removeFavorite } = useFavorites();

  // Fetch related contents
  const { data: relatedContents, isLoading: isLoadingRelated } = useRelatedContents({
    contentId: id || "",
    brand: undefined, // Will be set after content loads
    machineType: undefined,
  });

  // Fetch content details
  const { data: content, isLoading, error } = useQuery({
    queryKey: ["content", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contents")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return data as Content | null;
    },
    enabled: !!id,
  });

  // Increment view count
  const incrementViewsMutation = useMutation({
    mutationFn: async () => {
      if (!id || !content) return;
      const { error } = await supabase
        .from("contents")
        .update({ views: (content.views || 0) + 1 })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["content", id] });
    },
  });

  // Increment views on first load
  const hasIncrementedViews = useQuery({
    queryKey: ["content-viewed", id],
    queryFn: async () => {
      await incrementViewsMutation.mutateAsync();
      return true;
    },
    enabled: !!content && !isLoading,
    staleTime: Infinity,
  });

  const isContentFavorite = content ? isFavorite(content.type, content.id) : false;

  const handleToggleFavorite = async () => {
    if (!content) return;
    
    if (isContentFavorite) {
      await removeFavorite(content.type, content.id);
    } else {
      await addFavorite(
        content.type,
        content.id,
        content.title,
        content.description || undefined,
        content.image_url || undefined
      );
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: content?.title,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  if (isLoading) {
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

  if (error || !content) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex flex-col items-center justify-center py-20">
          <FileText className="w-16 h-16 text-muted-foreground/30 mb-4" />
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Conteúdo não encontrado
          </h2>
          <p className="text-muted-foreground mb-6">
            O conteúdo que você está procurando não existe ou foi removido.
          </p>
          <Button variant="industrial" onClick={() => navigate("/busca")}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar para Busca
          </Button>
        </main>
        <Footer />
      </div>
    );
  }

  const typeInfo = typeLabels[content.type] || typeLabels.diagram;

  // Related contents section component
  function RelatedContentsSection({
    contentId,
    brand,
    machineType,
  }: {
    contentId: string;
    brand: string | null;
    machineType: string | null;
  }) {
    const { data: relatedContents, isLoading } = useRelatedContents({
      contentId,
      brand,
      machineType,
      limit: 4,
    });

    if (!brand && !machineType) return null;
    if (!isLoading && (!relatedContents || relatedContents.length === 0)) return null;

    return (
      <section className="py-8 px-4 bg-secondary/30">
        <div className="container mx-auto">
          <h2 className="text-xl font-bold text-foreground mb-6">
            Conteúdos Relacionados
          </h2>
          <RelatedContents contents={relatedContents || []} isLoading={isLoading} />
        </div>
      </section>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Back Navigation */}
        <div className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4">
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </div>
        </div>

        {/* Content Header */}
        <section className="py-8 px-4 bg-gradient-steel border-b border-border">
          <div className="container mx-auto">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Image/Preview */}
              <div className="lg:w-1/3">
                <div className="aspect-[4/3] bg-muted rounded-lg overflow-hidden border border-border">
                  {getContentImage(content.image_url, content.type, content.brand) ? (
                    <img
                      src={getContentImage(content.image_url, content.type, content.brand)}
                      alt={content.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-secondary">
                      <FileText className="w-20 h-20 text-muted-foreground/30" />
                    </div>
                  )}
                </div>
              </div>

              {/* Content Info */}
              <div className="lg:w-2/3">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <Badge
                    className="font-medium border-0 text-sm"
                    style={{ backgroundColor: typeInfo.color, color: "#000" }}
                  >
                    {typeInfo.label}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleShare}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <Share2 className="w-5 h-5" />
                    </Button>
                    <Button
                      variant={isContentFavorite ? "industrial" : "steel"}
                      onClick={handleToggleFavorite}
                      disabled={!user}
                      className="gap-2"
                    >
                      <Star
                        className={`w-4 h-4 ${isContentFavorite ? "fill-current" : ""}`}
                      />
                      {isContentFavorite ? "Favoritado" : "Favoritar"}
                    </Button>
                  </div>
                </div>

                <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
                  {content.title}
                </h1>

                {content.description && (
                  <p className="text-muted-foreground mb-6 leading-relaxed">
                    {content.description}
                  </p>
                )}

                {/* Meta Badges */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {content.brand && (
                    <Badge variant="secondary" className="text-sm">
                      {content.brand}
                    </Badge>
                  )}
                  {content.model && (
                    <Badge variant="secondary" className="text-sm">
                      {content.model}
                    </Badge>
                  )}
                  {content.year && (
                    <Badge variant="outline" className="text-sm">
                      {content.year}
                    </Badge>
                  )}
                  {content.machine_type && (
                    <Badge variant="outline" className="text-sm">
                      {content.machine_type}
                    </Badge>
                  )}
                  {content.system && (
                    <Badge variant="outline" className="text-sm flex items-center gap-1">
                      {systemIcons[content.system] || <Cog className="w-3 h-3" />}
                      {content.system}
                    </Badge>
                  )}
                </div>

                {/* Stats */}
                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4" />
                    <span>{content.views?.toLocaleString() || 0} visualizações</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {new Date(content.created_at).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Document Viewer */}
        <section className="py-8 px-4">
          <div className="container mx-auto">
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="font-semibold text-foreground">Visualização do Documento</h2>
                {content.file_url && (
                  <Button variant="industrial" size="sm" asChild>
                    <a href={content.file_url} target="_blank" rel="noopener noreferrer">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </a>
                  </Button>
                )}
              </div>
              
              <div className="aspect-[16/9] bg-muted flex items-center justify-center">
                {content.file_url ? (
                  <iframe
                    src={content.file_url}
                    className="w-full h-full"
                    title={content.title}
                  />
                ) : (
                  <div className="text-center py-20">
                    <FileText className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                    <p className="text-muted-foreground">
                      Documento não disponível para visualização online.
                    </p>
                    <p className="text-sm text-muted-foreground/70 mt-2">
                      Entre em contato para solicitar acesso ao documento completo.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Related Contents */}
        <RelatedContentsSection
          contentId={content.id}
          brand={content.brand}
          machineType={content.machine_type}
        />

        {/* Login prompt for non-authenticated users */}
        {!user && (
          <section className="py-8 px-4">
            <div className="container mx-auto">
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-6 text-center">
                <Star className="w-8 h-8 mx-auto text-primary mb-3" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Faça login para favoritar
                </h3>
                <p className="text-muted-foreground mb-4">
                  Crie uma conta para salvar seus conteúdos favoritos e acessá-los a qualquer momento.
                </p>
                <div className="flex items-center justify-center gap-3">
                  <Button variant="steel" onClick={() => navigate("/login")}>
                    Entrar
                  </Button>
                  <Button variant="industrial" onClick={() => navigate("/cadastro")}>
                    Criar Conta
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
