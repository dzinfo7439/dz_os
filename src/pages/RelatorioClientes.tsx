
import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, TrendingUp, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { useClientReport } from "@/hooks/useRelatorio";
import { ClienteRelatorio } from "@/services/relatorioService";
import { formatCurrency } from "@/lib/utils";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { DataTable, ColumnDef } from "@/components/ui/DataTable";

const PAGE_SIZE = 10;

const RelatorioClientesPage = () => {
  const [page, setPage] = useState(1);
  const { data: clientes, isLoading, isError, refetch } = useClientReport();

  const paginatedClientes = useMemo(() => {
    if (!clientes) return [];
    const startIndex = (page - 1) * PAGE_SIZE;
    return clientes.slice(startIndex, startIndex + PAGE_SIZE).map((cliente, index) => ({
      ...cliente,
      rank: startIndex + index + 1, // Adiciona o rank baseado na paginação
    }));
  }, [clientes, page]);

  const totalPages = useMemo(() => {
    if (!clientes) return 0;
    return Math.ceil(clientes.length / PAGE_SIZE);
  }, [clientes]);

  const stats = useMemo(() => {
    if (!clientes) return null;
    const totalFaturado = clientes.reduce((acc, cliente) => acc + cliente.total_valor, 0);
    const totalOS = clientes.reduce((acc, cliente) => acc + Number(cliente.total_os), 0);
    return {
      totalClientes: clientes.length,
      totalFaturado,
      ticketMedioGeral: totalOS > 0 ? totalFaturado / totalOS : 0,
      totalOS,
    };
  }, [clientes]);

  const columns: ColumnDef<ClienteRelatorio & { rank: number }>[] = [
    {
        accessorKey: 'rank',
        header: 'Rank',
        cell: (row) => <span className="font-bold text-primary">#{row.rank}</span>,
    },
    {
        accessorKey: 'nome_cliente',
        header: 'Cliente',
        cell: (row) => <span className="font-medium">{row.nome_cliente}</span>,
    },
    {
        accessorKey: 'total_os',
        header: 'Total de OS',
        headerClassName: 'text-right',
        cellClassName: 'text-right',
        cell: (row) => row.total_os,
    },
    {
        accessorKey: 'total_valor',
        header: 'Faturamento Total',
        headerClassName: 'text-right',
        cellClassName: 'font-medium text-right',
        cell: (row) => formatCurrency(row.total_valor),
    },
    {
        accessorKey: 'ultima_os_data',
        header: 'Última OS',
        cell: (row) => new Date(row.ultima_os_data).toLocaleDateString("pt-BR"),
    },
  ];

  if (isError) {
    return (
      <div className="flex flex-col h-full gap-4 p-4">
        <ErrorState 
            title="Erro ao Carregar Relatório"
            description="Houve um problema ao buscar os dados. Verifique sua conexão e confirme se a migração SQL da função 'get_client_report_data' foi executada no Supabase."
            onRetry={refetch} 
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-4">
      <PageHeader
        title="Relatório de Clientes"
        description="Análise do perfil e faturamento dos clientes"
        icon={Users}
      >
        <Button onClick={() => refetch()} disabled={isLoading} variant="outline">
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Atualizar
        </Button>
      </PageHeader>

      <Card className="card-glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <TrendingUp className="h-5 w-5" />
            Estatísticas Gerais
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading || !stats ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div><p className="text-2xl font-bold text-primary">{stats.totalClientes}</p><p className="text-sm text-muted-foreground">Total de Clientes</p></div>
              <div><p className="text-2xl font-bold text-green-400">{formatCurrency(stats.totalFaturado)}</p><p className="text-sm text-muted-foreground">Faturamento Total</p></div>
              <div><p className="text-2xl font-bold text-cyan-400">{formatCurrency(stats.ticketMedioGeral)}</p><p className="text-sm text-muted-foreground">Ticket Médio</p></div>
              <div><p className="text-2xl font-bold text-purple-400">{stats.totalOS}</p><p className="text-sm text-muted-foreground">Total de OS</p></div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="card-glass flex-grow flex flex-col">
        <CardHeader>
          <CardTitle className="text-foreground">Ranking de Clientes por Faturamento ({clientes?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent className="p-0 flex-grow rounded-b-lg overflow-hidden">
          <DataTable
            columns={columns}
            data={paginatedClientes}
            isLoading={isLoading}
            pagination={{
              currentPage: page,
              totalPages,
              onPageChange: setPage,
            }}
            emptyState={
              <EmptyState icon={Users} title="Nenhum Cliente" description="Nenhum dado de cliente encontrado para gerar o relatório."/>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default RelatorioClientesPage;
