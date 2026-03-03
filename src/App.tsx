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
import Diagnostico from "./pages/Diagnostico";
import CodigosFalha from "./pages/CodigosFalha";
import Manutencao from "./pages/Manutencao";
import ManutencaoDetalhe from "./pages/ManutencaoDetalhe";
import Historico from "./pages/Historico";
import Planos from "./pages/Planos";
import BibliotecaTecnica from "./pages/BibliotecaTecnica";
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
            <Route path="/diagnostico" element={<Diagnostico />} />
            <Route path="/codigos-falha" element={<CodigosFalha />} />
            <Route path="/manutencao" element={<Manutencao />} />
            <Route path="/manutencao/:planId" element={<ManutencaoDetalhe />} />
            <Route path="/historico" element={<Historico />} />
            <Route path="/planos" element={<Planos />} />
            <Route path="/biblioteca-tecnica" element={<BibliotecaTecnica />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
