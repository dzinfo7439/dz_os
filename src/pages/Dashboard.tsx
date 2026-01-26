
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LayoutDashboard,
  ClipboardList,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  Landmark,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, Line, ComposedChart } from 'recharts';
import { PageHeader } from "@/components/PageHeader";
import { relatorioService, DashboardData } from "@/services/relatorioService"; // Importando o serviço e tipo
import { ErrorState } from "@/components/ui/ErrorState";
import { FinancialReportSkeleton } from "@/components/skeletons/FinancialReportSkeleton";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="p-2 bg-background/80 backdrop-blur-sm border border-border rounded-lg shadow-lg">
        <p className="label font-bold text-foreground">{`${label}`}</p>
        {payload.map((pld: any, index: number) => (
          <p key={index} style={{ color: pld.color }}>
            {`${pld.name}: ${pld.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  // Reativado a busca de dados com react-query
  const { 
    data: dashboardData, 
    isLoading, 
    isError, 
    error, 
    refetch 
  } = useQuery<DashboardData, Error>({
    queryKey: ['dashboardData'],
    queryFn: relatorioService.getDashboardData, // Usando a nova função do serviço
    staleTime: 1000 * 60 * 5, // 5 minutos
    refetchInterval: 1000 * 60 * 10, // 10 minutos
  });

  const currentYear = new Date().getFullYear();

  const dadosGrafico = useMemo(() => {
    if (!dashboardData?.dadosGrafico) return [];
    // Renomeia as chaves para compatibilidade com o gráfico (se necessário)
    return dashboardData.dadosGrafico.map(item => ({
      ...item,
      Faturamento: item.Receita,
      Gastos: item.Despesas
    }));
  }, [dashboardData?.dadosGrafico]);
  
  const dadosResumoAnual = useMemo(() => (dadosGrafico ? [...dadosGrafico].reverse() : []), [dadosGrafico]);

  if (isLoading) {
    return <FinancialReportSkeleton />;
  }

  if (isError) {
    return (
      <ErrorState 
        title="Erro ao Carregar Dashboard"
        message={error?.message || "Não foi possível buscar os dados do dashboard. Verifique a console para mais detalhes."}
        onRetry={refetch}
      />
    );
  }

  const estatisticas = dashboardData?.estatisticas;

  return (
    <div className="flex flex-col h-full gap-4">
      <PageHeader 
        title="Dashboard" 
        description="Visão geral do sistema"
        icon={LayoutDashboard} 
      />

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 flex-shrink-0">
        {/* Cards de estatísticas */}
        <Card className="card-glass flex flex-col h-full hover:border-blue-400/50 transition-colors">
          <CardContent className="p-4 relative flex items-center h-full">
            <ClipboardList className="h-4 w-4 text-blue-400/70 absolute top-4 right-4" />
            <div>
              <div className="text-xl font-bold text-blue-400">{estatisticas?.ordensAbertas ?? 0}</div>
              <div className="text-xs text-muted-foreground">Abertas</div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-glass flex flex-col h-full hover:border-yellow-400/50 transition-colors">
          <CardContent className="p-4 relative flex items-center h-full">
            <Clock className="h-4 w-4 text-yellow-400/70 absolute top-4 right-4" />
            <div>
              <div className="text-xl font-bold text-yellow-400">{estatisticas?.ordensEmAndamento ?? 0}</div>
              <div className="text-xs text-muted-foreground">Em Andamento</div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-glass flex flex-col h-full hover:border-green-400/50 transition-colors">
          <CardContent className="p-4 relative flex items-center h-full">
            <CheckCircle className="h-4 w-4 text-green-400/70 absolute top-4 right-4" />
            <div>
              <div className="text-xl font-bold text-green-400">{estatisticas?.ordensConcluidas ?? 0}</div>
              <div className="text-xs text-muted-foreground">Concluídas</div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-glass flex flex-col h-full hover:border-cyan-400/50 transition-colors">
          <CardContent className="p-4 relative flex items-center h-full">
            <DollarSign className="h-4 w-4 text-cyan-400/70 absolute top-4 right-4" />
            <div>
              <div className="text-xl font-bold text-cyan-400">
                {(estatisticas?.faturamentoMensal ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </div>
              <div className="text-xs text-muted-foreground">Faturamento (Mês)</div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-glass flex flex-col h-full hover:border-orange-400/50 transition-colors">
          <CardContent className="p-4 relative flex items-center h-full">
            <Landmark className="h-4 w-4 text-orange-400/70 absolute top-4 right-4" />
            <div>
              <div className="text-xl font-bold text-orange-400">
                {(estatisticas?.totalGastosMes ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </div>
              <div className="text-xs text-muted-foreground">Gastos (Mês)</div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-glass flex flex-col h-full hover:border-red-400/50 transition-colors">
          <CardContent className="p-4 relative flex items-center h-full">
            <TrendingUp className="h-4 w-4 text-red-400/70 absolute top-4 right-4" />
            <div>
              <div className="text-xl font-bold text-red-400">
                {(estatisticas?.valorPendente ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </div>
              <div className="text-xs text-muted-foreground">Pendente</div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 min-h-0">
        <Card className="lg:col-span-3 card-glass flex flex-col h-[450px]">
          <CardHeader className="pb-2"><CardTitle className="text-sm md:text-base text-foreground">Análise Financeira (Últimos 12 Meses)</CardTitle></CardHeader>
          <CardContent className="flex-grow p-2 md:p-6 pt-0">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={dadosGrafico} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border) / 0.5)" />
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickFormatter={(value) => `R$${(value/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{fontSize: "10px"}} />
                <Line type="monotone" dataKey="Faturamento" stroke="hsl(var(--primary))" strokeWidth={2} />
                <Line type="monotone" dataKey="Gastos" stroke="hsl(var(--destructive))" strokeWidth={2} />
                <Line type="monotone" dataKey="Lucro" stroke="#82ca9d" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2 card-glass flex flex-col h-[450px]">
          <CardHeader>
            <CardTitle className="flex items-center text-lg">
              <span className="flex-1 text-left">Resumo por Mês</span>
              <span className="text-muted-foreground px-4">|</span>
              <span className="flex-1 text-right text-primary font-semibold">{currentYear}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-grow overflow-y-auto">
            <div className="space-y-1">
              {dadosResumoAnual.length > 0 ? (
                <>
                  <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border/50 bg-card px-4 py-2 text-xs font-semibold text-muted-foreground">
                    <span className="w-[25%]" >Mês</span>
                    <div className="flex flex-1 justify-end gap-2 text-right">
                      <span className="w-[30%] text-center">Faturamento</span>
                      <span className="w-[30%] text-center">Gastos</span>
                      <span className="w-[30%] text-center">Saldo</span>
                    </div>
                  </div>
                  <div className="text-xs px-2">
                    {dadosResumoAnual.map((mes) => (
                      <div key={mes.name} className="flex justify-between items-center px-2 py-2 rounded-md hover:bg-muted/50">
                        <span className="w-[25%] font-semibold text-foreground capitalize">{mes.nomeCompleto}</span>
                        <div className="flex flex-1 justify-end gap-2 font-mono text-right">
                          <span className="w-[30%] text-center text-primary whitespace-nowrap">
                            {mes.Faturamento.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </span>
                          <span className="w-[30%] text-center text-orange-400 whitespace-nowrap">
                            {mes.Gastos.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </span>
                          <span className={`w-[30%] text-center font-bold whitespace-nowrap ${mes.Lucro >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {mes.Lucro.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center text-muted-foreground pt-12">Nenhum dado financeiro para exibir.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
