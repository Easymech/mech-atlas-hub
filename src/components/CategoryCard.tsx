import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface CategoryCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  iconColor: string;
  onClick?: () => void;
}

export function CategoryCard({ icon: Icon, title, description, iconColor, onClick }: CategoryCardProps) {
  return (
    <Card 
      variant="interactive" 
      className="group cursor-pointer"
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div 
            className="flex-shrink-0 w-14 h-14 rounded-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
            style={{ backgroundColor: `${iconColor}20` }}
          >
            <Icon className="w-7 h-7" style={{ color: iconColor }} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
              {title}
            </h3>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {description}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
