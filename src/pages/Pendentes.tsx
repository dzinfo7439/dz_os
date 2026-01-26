
import { useState, useMemo, useCallback, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from 'date-fns';
import { HandCoins, Search, DollarSign } from "lucide-react";

// Services & Types
import { ordemServicoService, OrdemServicoComJoins } from "@/services/ordemServicoService";
import { StatusOs } from "@/types/domain";

// Components
import { PageHeader } from "@/components/PageHeader"; 
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, ColumnDef } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/badge';
import { RegistrarPagamentoDialog } from "@/components/ordem-servico/RegistrarPagamentoDialog";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// Libs & Utils
import { useDebounce } from "@/hooks/useDebounce";
import { formatCurrency, getStatusBadgeClasses, cn } from '@/lib/utils';

const ITEMS_PER_PAGE = 4;

const FinancialSummary = ({ ordens }: { ordens: OrdemServicoComJoins[] }) => {
    const { totalPendente, totalEmAtraso } = useMemo(() => {
        const now = new Date();
        let totalPendente = 0;
        let totalEmAtraso = 0;
        
        ordens.forEach(os => {
            const valorRestante = os.valor_restante ?? 0;
            if (valorRestante > 0) {
                totalPendente += valorRestante;
                const dataConclusao = os.data_conclusao ? new Date(os.data_conclusao) : new Date(os.created_at);
                const diasDesdeConclusao = (now.getTime() - dataConclusao.getTime()) / (1000 * 3600 * 24);
                if (diasDesdeConclusao > 30) {
                    totalEmAtraso += valorRestante;
                }
            }
        });

        return { totalPendente, totalEmAtraso };
    }, [ordens]);

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
            <Card className="card-glass hover:border-amber-400/50 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total a Receber (página)</CardTitle>
                    <HandCoins className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-amber-400">{formatCurrency(totalPendente)}</div>
                    <p className="text-xs text-muted-foreground">Soma dos valores pendentes nesta página</p>
                </CardContent>
            </Card>
            <Card className="card-glass hover:border-red-500/50 transition-colors">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{'Pendente há >30 dias (página)'}</CardTitle>
                    <HandCoins className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-red-500">{formatCurrency(totalEmAtraso)}</div>
                    <p className="text-xs text-muted-foreground">Valores pendentes por mais de um mês nesta página</p>
                </CardContent>
            </Card>
        </div>
    );
};

const StatusBadge = ({ status }: { status: StatusOs | undefined | null }) => {
  if (!status) {
    return <Badge className={cn("font-medium justify-center text-xs", getStatusBadgeClasses('slate'))}>Sem Status</Badge>;
  }
  return <Badge className={cn("font-medium justify-center text-xs", getStatusBadgeClasses(status.cor))}>{status.status}</Badge>;
};

export default function PendentesPage() {
  const [isPagamentoDialogOpen, setIsPagamentoDialogOpen] = useState(false);
  const [ordemSelecionada, setOrdemSelecionada] = useState<OrdemServicoComJoins | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm]);

  const { data: result, isLoading, isError, refetch } = useQuery({
    queryKey: ['pendencias', debouncedSearchTerm, currentPage],
    queryFn: () => ordemServicoService.getPaged(
        currentPage,
        ITEMS_PER_PAGE,
        debouncedSearchTerm,
        'nome_cliente',
        undefined, // statusId - não aplicável aqui
        true       // apenasPendentes - o filtro principal desta página
    ),
    keepPreviousData: true,
  });

  const handleAbrirRegistroPagamento = useCallback((ordem: OrdemServicoComJoins) => {
    setOrdemSelecionada(ordem);
    setIsPagamentoDialogOpen(true);
  }, []);

  const ordensNestaPagina = useMemo(() => result?.data ?? [], [result]);
  const totalPages = useMemo(() => {
    const totalCount = result?.count ?? 0;
    return Math.ceil(totalCount / ITEMS_PER_PAGE);
  }, [result]);

  const columns = useMemo((): ColumnDef<OrdemServicoComJoins>[] => [
    {
      accessorKey: 'cliente.nome',
      header: 'Cliente',
      cell: ({ row }) => {
          const nome = row.original.cliente?.nome ?? 'N/A';
          return <span className="font-medium">{nome}</span>;
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Data da OS',
      cell: ({ row }) => {
        const date = row.original.created_at;
        if (!date) return 'N/A';
        return format(new Date(date), 'dd/MM/yyyy');
      },
    },
    {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'valor_total',
      header: 'Valor Total',
      cell: ({ row }) => formatCurrency(row.original.valor_total),
      headerClassName: 'text-right',
      cellClassName: 'text-right tabular-nums text-blue-400',
    },
    {
      accessorKey: 'valor_restante',
      header: 'Valor Pendente',
      cell: ({ row }) => formatCurrency(row.original.valor_restante),
      headerClassName: 'text-right',
      cellClassName: 'text-right font-bold tabular-nums text-red-500',
    },
    {
      id: 'actions',
      header: 'Ação',
      headerClassName: 'text-center',
      cellClassName: 'text-center py-1.5',
      cell: ({ row }) => (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={() => handleAbrirRegistroPagamento(row.original)} className="h-8 w-8 text-green-500 hover:text-green-400">
                        <DollarSign className="h-4 w-4" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent><p>Registrar Pagamento</p></TooltipContent>
            </Tooltip>
        </TooltipProvider>
      ),
    },
  ], [handleAbrirRegistroPagamento]);

  if (isError) {
    return <ErrorState title="Erro ao Carregar Pendências" description="Houve um problema ao buscar os dados. Tente novamente." onRetry={refetch} />;
  }

  return (
    <div className="flex flex-col gap-6 h-full">
      <PageHeader
        title="Pendências Financeiras"
        description="Ordens de serviço que aguardam pagamento total ou parcial."
        icon={HandCoins}
      />

      {!isLoading && <FinancialSummary ordens={ordensNestaPagina} />}

      <Card className="card-glass flex flex-col flex-1">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Ordens com Saldo Devedor</CardTitle>
            <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                    placeholder="Buscar por cliente..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                />
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1">
          <DataTable
            className="h-full"
            columns={columns}
            data={ordensNestaPagina}
            isLoading={isLoading}
            pagination={{ currentPage, totalPages, onPageChange: setCurrentPage }}
            emptyState={
                <EmptyState 
                    icon={HandCoins}
                    title="Nenhuma Pendência Encontrada"
                    description={searchTerm 
                        ? "Nenhuma OS pendente corresponde à sua busca."
                        : "Ótimo trabalho! Não há nenhuma ordem de serviço com pagamento pendente."}
                />
            }
            minRows={ITEMS_PER_PAGE}
          />
        </CardContent>
      </Card>
      
      <RegistrarPagamentoDialog 
        isOpen={isPagamentoDialogOpen}
        onOpenChange={setIsPagamentoDialogOpen}
        ordemServico={ordemSelecionada}
      />
    </div>
  );
}
