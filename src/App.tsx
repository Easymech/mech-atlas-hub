import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import MinhaConta from "./pages/MinhaConta";
import Busca from "./pages/Busca";
import ConteudoDetalhes from "./pages/ConteudoDetalhes";
import Diagnostico from "./pages/Diagnostico";
import Catalogos from "./pages/Catalogos";
import Diagramas from "./pages/Diagramas";
import Manuais from "./pages/Manuais";
import CodigosFalha from "./pages/CodigosFalha";
import Manutencao from "./pages/Manutencao";
import ManutencaoDetalhe from "./pages/ManutencaoDetalhe";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/minha-conta" element={<MinhaConta />} />
            <Route path="/busca" element={<Busca />} />
            <Route path="/conteudo/:id" element={<ConteudoDetalhes />} />
            <Route path="/diagnostico" element={<Diagnostico />} />
            <Route path="/catalogos" element={<Catalogos />} />
            <Route path="/diagramas" element={<Diagramas />} />
            <Route path="/manuais" element={<Manuais />} />
            <Route path="/codigos-falha" element={<CodigosFalha />} />
            <Route path="/manutencao" element={<Manutencao />} />
            <Route path="/manutencao/:planId" element={<ManutencaoDetalhe />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
