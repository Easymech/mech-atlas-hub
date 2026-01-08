import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SearchBar } from "@/components/SearchBar";
import { ContentCard } from "@/components/ContentCard";
import { useContents, ContentFilters } from "@/hooks/useContents";
import { useAuth } from "@/contexts/AuthContext";
import { useSearchHistory } from "@/hooks/useSearchHistory";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, FileText, BookOpen, FolderOpen, LayoutGrid } from "lucide-react";

export default function Busca() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToHistory } = useSearchHistory();
  const [filters, setFilters] = useState<ContentFilters>({});
  const [activeType, setActiveType] = useState<string>("all");

  const { data: contents, isLoading, error } = useContents({
    ...filters,
    type: activeType !== "all" ? activeType : undefined,
  });

  const handleSearch = (query: string, searchFilters: {
    brand: string;
    model: string;
    year: string;
    machineType: string;
    system: string;
  }) => {
    const newFilters: ContentFilters = {
      query: query || undefined,
      brand: searchFilters.brand || undefined,
      model: searchFilters.model || undefined,
      year: searchFilters.year || undefined,
      machineType: searchFilters.machineType || undefined,
      system: searchFilters.system || undefined,
    };
    
    setFilters(newFilters);

    // Save to search history if user is logged in
    if (user && query) {
      addToHistory(query, searchFilters);
    }
  };

  const typeStats = {
    all: contents?.length || 0,
    diagram: contents?.filter(c => c.type === "diagram").length || 0,
    manual: contents?.filter(c => c.type === "manual").length || 0,
    catalog: contents?.filter(c => c.type === "catalog").length || 0,
  };

  // When filtering by type in tabs, we need to count from unfiltered data
  const { data: allContents } = useContents(filters);
  const filteredTypeStats = {
    all: allContents?.length || 0,
    diagram: allContents?.filter(c => c.type === "diagram").length || 0,
    manual: allContents?.filter(c => c.type === "manual").length || 0,
    catalog: allContents?.filter(c => c.type === "catalog").length || 0,
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Search Section */}
        <section className="py-8 px-4 bg-gradient-steel border-b border-border">
          <div className="container mx-auto">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-6 text-center">
              Buscar <span className="text-gradient-industrial">Conteúdo Técnico</span>
            </h1>
            <SearchBar onSearch={handleSearch} />
          </div>
        </section>

        {/* Content Type Tabs */}
        <section className="py-6 px-4 border-b border-border">
          <div className="container mx-auto">
            <Tabs value={activeType} onValueChange={setActiveType}>
              <TabsList className="grid grid-cols-4 w-full max-w-2xl mx-auto bg-muted">
                <TabsTrigger value="all" className="flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4" />
                  <span className="hidden sm:inline">Todos</span>
                  <span className="text-xs bg-secondary px-1.5 py-0.5 rounded">
                    {filteredTypeStats.all}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="diagram" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">Diagramas</span>
                  <span className="text-xs bg-secondary px-1.5 py-0.5 rounded">
                    {filteredTypeStats.diagram}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="manual" className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  <span className="hidden sm:inline">Manuais</span>
                  <span className="text-xs bg-secondary px-1.5 py-0.5 rounded">
                    {filteredTypeStats.manual}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="catalog" className="flex items-center gap-2">
                  <FolderOpen className="w-4 h-4" />
                  <span className="hidden sm:inline">Catálogos</span>
                  <span className="text-xs bg-secondary px-1.5 py-0.5 rounded">
                    {filteredTypeStats.catalog}
                  </span>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </section>

        {/* Results Section */}
        <section className="py-8 px-4">
          <div className="container mx-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="ml-3 text-muted-foreground">Carregando conteúdos...</span>
              </div>
            ) : error ? (
              <div className="text-center py-20">
                <p className="text-destructive">Erro ao carregar conteúdos. Tente novamente.</p>
              </div>
            ) : contents && contents.length > 0 ? (
              <>
                <p className="text-muted-foreground mb-6">
                  {contents.length} resultado{contents.length !== 1 ? "s" : ""} encontrado{contents.length !== 1 ? "s" : ""}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {contents.map((content) => (
                    <ContentCard
                      key={content.id}
                      title={content.title}
                      category={content.machine_type || "Geral"}
                      brand={content.brand || "N/A"}
                      model={content.model || "N/A"}
                      type={content.type}
                      views={content.views}
                      imageUrl={content.image_url || undefined}
                      onClick={() => navigate(`/conteudo/${content.id}`)}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-20">
                <FileText className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  Nenhum conteúdo encontrado
                </h3>
                <p className="text-muted-foreground">
                  Tente ajustar os filtros ou realizar uma nova busca.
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
