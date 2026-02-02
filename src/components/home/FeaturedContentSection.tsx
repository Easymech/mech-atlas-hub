import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ContentCard } from "@/components/ContentCard";
import { useContents } from "@/hooks/useContents";
import { getContentImage } from "@/lib/imageHelper";
import { ChevronRight, Loader2 } from "lucide-react";

export function FeaturedContentSection() {
  const navigate = useNavigate();
  const { data: featuredData, isLoading } = useContents({}, 1, "views");
  const featuredContents = featuredData?.data?.slice(0, 4) || [];

  return (
    <section className="py-16 lg:py-20 bg-gradient-to-b from-transparent via-muted/30 to-transparent">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-foreground mb-2">
              Conteúdo em Destaque
            </h2>
            <p className="text-muted-foreground">
              Os documentos mais acessados pela comunidade
            </p>
          </div>
          <Button variant="ghost" className="hidden sm:flex" onClick={() => navigate("/busca")}>
            Ver mais
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredContents.map((content) => (
              <ContentCard
                key={content.id}
                title={content.title}
                category={content.machine_type || "Geral"}
                brand={content.brand || "N/A"}
                model={content.model || "N/A"}
                type={content.type}
                views={content.views}
                imageUrl={getContentImage(content.image_url, content.type, content.brand)}
                onClick={() => navigate(`/conteudo/${content.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
