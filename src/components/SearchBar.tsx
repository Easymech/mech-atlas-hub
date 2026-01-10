import { useState, useEffect } from "react";
import { Search, Filter, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/useDebounce";

interface SearchBarProps {
  onSearch?: (query: string, filters: SearchFilters) => void;
  isLoading?: boolean;
}

export interface SearchFilters {
  brand: string;
  model: string;
  year: string;
  machineType: string;
  system: string;
}

const brands = ["Caterpillar", "Volvo", "Komatsu", "John Deere", "Case", "New Holland", "JCB", "Hitachi"];
const machineTypes = ["Escavadeira", "Retroescavadeira", "Pá Carregadeira", "Trator", "Caminhão", "Automóvel"];
const systems = ["Elétrico", "Hidráulico", "Motor", "Transmissão", "Pneumático", "Eletrônico"];
const years = Array.from({ length: 30 }, (_, i) => String(2025 - i));

export function SearchBar({ onSearch, isLoading }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    brand: "",
    model: "",
    year: "",
    machineType: "",
    system: "",
  });

  // Debounce query and model input
  const debouncedQuery = useDebounce(query, 400);
  const debouncedModel = useDebounce(filters.model, 400);

  // Trigger search when debounced values change
  useEffect(() => {
    onSearch?.(debouncedQuery, { ...filters, model: debouncedModel });
  }, [debouncedQuery, debouncedModel, filters.brand, filters.year, filters.machineType, filters.system]);

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      brand: "",
      model: "",
      year: "",
      machineType: "",
      system: "",
    });
    setQuery("");
  };

  const hasActiveFilters = Object.values(filters).some((v) => v !== "") || query !== "";

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Main Search Bar */}
      <div className="relative flex items-center gap-2">
        <div className="relative flex-1">
          {isLoading ? (
            <Loader2 className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary animate-spin" />
          ) : (
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          )}
          <Input
            type="text"
            placeholder="Buscar por código de erro, peça, diagrama ou procedimento..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-12 pr-4 h-14 text-base bg-card border-border focus:border-primary rounded-lg"
          />
        </div>
        <Button
          variant="steel"
          size="lg"
          onClick={() => setShowFilters(!showFilters)}
          className={`h-14 px-4 ${showFilters ? "border-primary" : ""}`}
        >
          <Filter className="h-5 w-5" />
          <span className="hidden sm:inline ml-2">Filtros</span>
          {hasActiveFilters && (
            <span className="ml-1 bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded-full">
              {Object.values(filters).filter((v) => v !== "").length + (query ? 1 : 0)}
            </span>
          )}
        </Button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="mt-4 p-4 bg-card border border-border rounded-lg animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-foreground">Filtros Avançados</h4>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="h-4 w-4 mr-1" />
                Limpar tudo
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <Select value={filters.brand} onValueChange={(v) => handleFilterChange("brand", v)}>
              <SelectTrigger className="bg-secondary/50">
                <SelectValue placeholder="Marca" />
              </SelectTrigger>
              <SelectContent>
                {brands.map((brand) => (
                  <SelectItem key={brand} value={brand}>
                    {brand}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              placeholder="Modelo"
              value={filters.model}
              onChange={(e) => handleFilterChange("model", e.target.value)}
              className="bg-secondary/50"
            />

            <Select value={filters.year} onValueChange={(v) => handleFilterChange("year", v)}>
              <SelectTrigger className="bg-secondary/50">
                <SelectValue placeholder="Ano" />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year} value={year}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.machineType} onValueChange={(v) => handleFilterChange("machineType", v)}>
              <SelectTrigger className="bg-secondary/50">
                <SelectValue placeholder="Tipo de Máquina" />
              </SelectTrigger>
              <SelectContent>
                {machineTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.system} onValueChange={(v) => handleFilterChange("system", v)}>
              <SelectTrigger className="bg-secondary/50">
                <SelectValue placeholder="Sistema" />
              </SelectTrigger>
              <SelectContent>
                {systems.map((system) => (
                  <SelectItem key={system} value={system}>
                    {system}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      )}
    </div>
  );
}
