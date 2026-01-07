import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Star, Eye } from "lucide-react";

interface ContentCardProps {
  title: string;
  category: string;
  brand: string;
  model: string;
  type: "diagram" | "manual" | "catalog" | "procedure";
  views?: number;
  isFavorite?: boolean;
  imageUrl?: string;
  onClick?: () => void;
}

const typeLabels: Record<string, { label: string; color: string }> = {
  diagram: { label: "Diagrama", color: "hsl(185, 100%, 50%)" },
  manual: { label: "Manual", color: "hsl(45, 100%, 50%)" },
  catalog: { label: "Catálogo", color: "hsl(142, 71%, 45%)" },
  procedure: { label: "Procedimento", color: "hsl(25, 100%, 50%)" },
};

export function ContentCard({
  title,
  category,
  brand,
  model,
  type,
  views = 0,
  isFavorite = false,
  imageUrl,
  onClick,
}: ContentCardProps) {
  const typeInfo = typeLabels[type];

  return (
    <Card variant="interactive" className="group overflow-hidden" onClick={onClick}>
      {/* Image/Preview Area */}
      <div className="relative h-40 bg-muted overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-secondary">
            <FileText className="w-12 h-12 text-muted-foreground/50" />
          </div>
        )}
        
        {/* Type Badge */}
        <div className="absolute top-3 left-3">
          <Badge 
            className="font-medium border-0"
            style={{ backgroundColor: typeInfo.color, color: "#000" }}
          >
            {typeInfo.label}
          </Badge>
        </div>

        {/* Favorite Icon */}
        {isFavorite && (
          <div className="absolute top-3 right-3">
            <Star className="w-5 h-5 fill-primary text-primary" />
          </div>
        )}
      </div>

      <CardContent className="p-4">
        {/* Title */}
        <h3 className="font-semibold text-foreground line-clamp-2 mb-2 group-hover:text-primary transition-colors">
          {title}
        </h3>

        {/* Meta Info */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <Badge variant="secondary" className="text-xs">
            {brand}
          </Badge>
          <Badge variant="secondary" className="text-xs">
            {model}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {category}
          </Badge>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" />
            <span>{views.toLocaleString()} visualizações</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
