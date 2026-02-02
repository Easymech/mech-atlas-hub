import { Button } from "@/components/ui/button";
import { CategoryCard } from "@/components/CategoryCard";
import {
  Zap,
  Droplets,
  Settings,
  Cog,
  Wind,
  Cpu,
  ChevronRight,
} from "lucide-react";

const categories = [
  {
    icon: Zap,
    title: "Diagramas Elétricos",
    description: "Esquemas completos de sistemas elétricos e eletrônicos",
    iconColor: "hsl(185, 100%, 50%)",
  },
  {
    icon: Droplets,
    title: "Sistema Hidráulico",
    description: "Circuitos hidráulicos, válvulas e cilindros",
    iconColor: "hsl(210, 100%, 50%)",
  },
  {
    icon: Settings,
    title: "Motor",
    description: "Diagramas de motor, injeção e alimentação",
    iconColor: "hsl(45, 100%, 50%)",
  },
  {
    icon: Cog,
    title: "Transmissão",
    description: "Caixa de câmbio, eixos e diferenciais",
    iconColor: "hsl(25, 100%, 50%)",
  },
  {
    icon: Wind,
    title: "Sistema Pneumático",
    description: "Freios a ar, suspensão pneumática",
    iconColor: "hsl(142, 71%, 45%)",
  },
  {
    icon: Cpu,
    title: "Eletrônica Embarcada",
    description: "ECUs, sensores e atuadores",
    iconColor: "hsl(280, 100%, 60%)",
  },
];

export function CategoriesSection() {
  return (
    <section className="py-16 lg:py-20">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl lg:text-3xl font-bold text-foreground mb-2">
              Explore por Sistema
            </h2>
            <p className="text-muted-foreground">
              Navegue pelos principais sistemas de máquinas e veículos
            </p>
          </div>
          <Button variant="ghost" className="hidden sm:flex">
            Ver todos
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category) => (
            <CategoryCard
              key={category.title}
              icon={category.icon}
              title={category.title}
              description={category.description}
              iconColor={category.iconColor}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
