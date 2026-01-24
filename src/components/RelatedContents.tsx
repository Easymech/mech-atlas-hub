import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Content } from "@/hooks/useContents";
import { FileText, Eye } from "lucide-react";
import { getContentImage } from "@/lib/imageHelper";

const typeLabels: Record<string, { label: string; color: string }> = {
  diagram: { label: "Diagrama", color: "hsl(185, 100%, 50%)" },
  manual: { label: "Manual", color: "hsl(45, 100%, 50%)" },
  catalog: { label: "Catálogo", color: "hsl(142, 71%, 45%)" },
};

interface RelatedContentsProps {
  contents: Content[];
  isLoading?: boolean;
}

export function RelatedContents({ contents, isLoading }: RelatedContentsProps) {
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="bg-card border border-border rounded-lg overflow-hidden animate-pulse"
          >
            <div className="aspect-[4/3] bg-muted" />
            <div className="p-4 space-y-3">
              <div className="h-4 bg-muted rounded w-3/4" />
              <div className="h-3 bg-muted rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!contents || contents.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {contents.map((content) => {
        const typeInfo = typeLabels[content.type] || typeLabels.diagram;

        return (
          <div
            key={content.id}
            onClick={() => navigate(`/conteudo/${content.id}`)}
            className="bg-card border border-border rounded-lg overflow-hidden cursor-pointer transition-all hover:border-primary/50 hover:shadow-lg group"
          >
            {/* Thumbnail */}
            <div className="aspect-[4/3] bg-muted relative overflow-hidden">
              {getContentImage(content.image_url, content.type, content.brand) ? (
                <img
                  src={getContentImage(content.image_url, content.type, content.brand)}
                  alt={content.title}
                  className="w-full h-full object-cover transition-transform group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-secondary">
                  <FileText className="w-10 h-10 text-muted-foreground/30" />
                </div>
              )}
              <Badge
                className="absolute top-2 left-2 font-medium border-0 text-xs"
                style={{ backgroundColor: typeInfo.color, color: "#000" }}
              >
                {typeInfo.label}
              </Badge>
            </div>

            {/* Info */}
            <div className="p-3">
              <h4 className="font-medium text-sm text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                {content.title}
              </h4>
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                {content.brand && <span>{content.brand}</span>}
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {content.views || 0}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
