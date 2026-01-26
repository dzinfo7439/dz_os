import { lazy, Suspense, useState, useEffect } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ThemeProvider } from "next-themes";
import { GlobalConfirmationDialog } from "./components/GlobalConfirmationDialog";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutos
      retry: 3,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
      refetchOnMount: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

const PageLoader = () => (
  <div className="flex h-full w-full items-center justify-center">
    <div className="text-center space-y-4">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
      <p className="text-muted-foreground">Carregando página...</p>
    </div>
  </div>
);

// Lazy loading de todas as páginas
const Capa = lazy(() => import("./pages/Capa"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Cadastros = lazy(() => import("./pages/Cadastros"));
const Clientes = lazy(() => import("./pages/Clientes"));
const Servicos = lazy(() => import("./pages/Servicos"));
const Produtos = lazy(() => import("./pages/Produtos"));
const TiposEquipamentos = lazy(() => import("./pages/TiposEquipamentos"));
const Marcas = lazy(() => import("./pages/Marcas"));
const StatusOs = lazy(() => import("./pages/StatusOs"));
const OrdensServico = lazy(() => import("./pages/OrdensServico"));
const Gastos = lazy(() => import("./pages/Gastos"));
const Pendentes = lazy(() => import("./pages/Pendentes"));
const Relatorios = lazy(() => import("./pages/Relatorios"));
const RelatorioVendas = lazy(() => import("./pages/RelatorioVendas"));
const RelatorioClientes = lazy(() => import("./pages/RelatorioClientes"));
const Configuracoes = lazy(() => import("./pages/Configuracoes"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Novas páginas de relatório
const RelatorioGeral = lazy(() => import("./pages/RelatorioGeral"));
const RelatorioFinanceiro = lazy(() => import("./pages/RelatorioFinanceiro"));
const RelatorioServicos = lazy(() => import("./pages/RelatorioServicos"));
const RelatorioProdutos = lazy(() => import("./pages/RelatorioProdutos"));
const RelatorioServicosPopulares = lazy(() => import("./pages/RelatorioServicosPopulares"));
const RelatorioProdutosPopulares = lazy(() => import("./pages/RelatorioProdutosPopulares"));

const App = () => {
  const [toastDuration, setToastDuration] = useState(() => {
    const savedDuration = localStorage.getItem('toastDuration');
    return savedDuration ? Number(savedDuration) : 5000; // Padrão de 5 segundos
  });

  useEffect(() => {
    const handleStorageChange = () => {
      const savedDuration = localStorage.getItem('toastDuration');
      if (savedDuration) {
        setToastDuration(Number(savedDuration));
      }
    };

    // O evento 'storage' é disparado na mesma página quando outro script no mesmo domínio modifica o localStorage.
    // O evento é acionado em 'Configuracoes.tsx' via `window.dispatchEvent(new Event('storage'));`
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" storageKey="vite-ui-theme">
        <TooltipProvider>
          <Sonner duration={toastDuration} />
          <GlobalConfirmationDialog /> 
          <BrowserRouter>
            <Layout>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/" element={<Capa />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/cadastros" element={<Cadastros />} />
                  <Route path="/clientes" element={<Clientes />} />
                  <Route path="/servicos" element={<Servicos />} />
                  <Route path="/produtos" element={<Produtos />} />
                  <Route path="/tipos-equipamentos" element={<TiposEquipamentos />} />
                  <Route path="/marcas" element={<Marcas />} />
                  <Route path="/status-os" element={<StatusOs />} />
                  <Route path="/ordens-servico" element={<OrdensServico />} />
                  <Route path="/gastos" element={<Gastos />} />
                  <Route path="/pendentes" element={<Pendentes />} />
                  <Route path="/relatorios" element={<Relatorios />} />
                  <Route path="/relatorio-vendas" element={<RelatorioVendas />} />
                  <Route path="/relatorio-clientes" element={<RelatorioClientes />} />
                  <Route path="/configuracoes" element={<Configuracoes />} />
                  <Route path="*" element={<NotFound />} />

                  {/* Novas rotas de relatórios */}
                  <Route path="/relatorio-geral" element={<RelatorioGeral />} />
                  <Route path="/relatorio-financeiro" element={<RelatorioFinanceiro />} />
                  <Route path="/relatorio-servicos" element={<RelatorioServicos />} />
                  <Route path="/relatorio-produtos" element={<RelatorioProdutos />} />
                   <Route path="/relatorio-servicos-populares" element={<RelatorioServicosPopulares />} />
                   <Route path="/relatorio-produtos-populares" element={<RelatorioProdutosPopulares />} />
                </Routes>
              </Suspense>
            </Layout>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
