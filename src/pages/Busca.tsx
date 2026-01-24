import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SearchBar, SearchFilters } from "@/components/SearchBar";
import { ContentCard } from "@/components/ContentCard";
import { useContents, useContentCounts, ContentFilters, ITEMS_PER_PAGE, SortOption } from "@/hooks/useContents";
import { useAuth } from "@/contexts/AuthContext";
import { useSearchHistory } from "@/hooks/useSearchHistory";
import { getContentImage } from "@/lib/imageHelper";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, FileText, BookOpen, FolderOpen, LayoutGrid, ChevronLeft, ChevronRight, ArrowUpDown } from "lucide-react";

export default function Busca() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToHistory } = useSearchHistory();
  const [filters, setFilters] = useState<ContentFilters>({});
  const [activeType, setActiveType] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortOption>("views");

  const { data: paginatedData, isLoading, error } = useContents(
    {
      ...filters,
      type: activeType !== "all" ? activeType : undefined,
    },
    currentPage,
    sortBy
  );

  const { data: counts } = useContentCounts(filters);

  const handleSearch = (query: string, searchFilters: SearchFilters) => {
    const newFilters: ContentFilters = {
      query: query || undefined,
      brand: searchFilters.brand || undefined,
      model: searchFilters.model || undefined,
      year: searchFilters.year || undefined,
      machineType: searchFilters.machineType || undefined,
      system: searchFilters.system || undefined,
    };
    
    setFilters(newFilters);
    setCurrentPage(1);

    // Save to search history if user is logged in and has a query
    if (user && query && query.length >= 3) {
      addToHistory(query, searchFilters);
    }
  };

  const handleTypeChange = (type: string) => {
    setActiveType(type);
    setCurrentPage(1);
  };

  const handleSortChange = (newSort: SortOption) => {
    setSortBy(newSort);
    setCurrentPage(1);
  };

  const contents = paginatedData?.data || [];
  const totalCount = paginatedData?.totalCount || 0;
  const totalPages = paginatedData?.totalPages || 1;

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push("...");
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push("...");
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Search Section */}
        <section className="py-8 px-4 bg-gradient-steel border-b border-border">
          <div className="container mx-auto">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2 text-center">
              Buscar <span className="text-gradient-industrial">Conteúdo Técnico</span>
            </h1>
            <p className="text-muted-foreground text-center mb-6 text-sm">
              Os resultados aparecem automaticamente enquanto você digita
            </p>
            <SearchBar onSearch={handleSearch} isLoading={isLoading} />
          </div>
        </section>

        {/* Content Type Tabs */}
        <section className="py-6 px-4 border-b border-border">
          <div className="container mx-auto">
            <Tabs value={activeType} onValueChange={handleTypeChange}>
              <TabsList className="grid grid-cols-4 w-full max-w-2xl mx-auto bg-muted">
                <TabsTrigger value="all" className="flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4" />
                  <span className="hidden sm:inline">Todos</span>
                  <span className="text-xs bg-secondary px-1.5 py-0.5 rounded">
                    {counts?.all || 0}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="diagram" className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">Diagramas</span>
                  <span className="text-xs bg-secondary px-1.5 py-0.5 rounded">
                    {counts?.diagram || 0}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="manual" className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  <span className="hidden sm:inline">Manuais</span>
                  <span className="text-xs bg-secondary px-1.5 py-0.5 rounded">
                    {counts?.manual || 0}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="catalog" className="flex items-center gap-2">
                  <FolderOpen className="w-4 h-4" />
                  <span className="hidden sm:inline">Catálogos</span>
                  <span className="text-xs bg-secondary px-1.5 py-0.5 rounded">
                    {counts?.catalog || 0}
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
            ) : contents.length > 0 ? (
              <>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                  <p className="text-muted-foreground">
                    {totalCount} resultado{totalCount !== 1 ? "s" : ""} encontrado{totalCount !== 1 ? "s" : ""}
                    {totalPages > 1 && (
                      <span className="ml-2">
                        • Página {currentPage} de {totalPages}
                      </span>
                    )}
                  </p>
                  
                  <div className="flex items-center gap-2">
                    <ArrowUpDown className="w-4 h-4 text-muted-foreground" />
                    <Select value={sortBy} onValueChange={(value) => handleSortChange(value as SortOption)}>
                      <SelectTrigger className="w-[180px] bg-card border-border">
                        <SelectValue placeholder="Ordenar por" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="views">Mais visualizados</SelectItem>
                        <SelectItem value="date">Mais recentes</SelectItem>
                        <SelectItem value="title">Título (A-Z)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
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
                      imageUrl={getContentImage(content.image_url, content.type, content.brand)}
                      onClick={() => navigate(`/conteudo/${content.id}`)}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <Button
                      variant="steel"
                      size="icon"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>

                    {getPageNumbers().map((page, index) =>
                      page === "..." ? (
                        <span key={`ellipsis-${index}`} className="px-2 text-muted-foreground">
                          ...
                        </span>
                      ) : (
                        <Button
                          key={page}
                          variant={currentPage === page ? "industrial" : "steel"}
                          size="icon"
                          onClick={() => handlePageChange(page as number)}
                        >
                          {page}
                        </Button>
                      )
                    )}

                    <Button
                      variant="steel"
                      size="icon"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                )}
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
