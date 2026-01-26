import { useState, useMemo, useCallback, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from 'date-fns';
import { ClipboardList, Plus, Edit, Trash2, DollarSign, PackageCheck } from "lucide-react";

// Services & Types
import { ordemServicoService, OrdemServicoComJoins, OrdemServicoSummary } from "@/services/ordemServicoService";
import { StatusOs } from "@/types/domain";
import { useStatusOs } from "@/hooks/useStatusOs";

// Components
import { PageHeader } from "@/components/PageHeader"; 
import { Button } from "@/components/ui/button";
import { OrdemServicoDialog } from "@/components/ordem-servico/OrdemServicoDialog";
import { RegistrarPagamentoDialog } from "@/components/ordem-servico/RegistrarPagamentoDialog";
import { OrdemServicoFilters } from "@/components/ordem-servico/OrdemServicoFilters";
import { OrdemServicoSummaryCards } from "@/components/ordem-servico/OrdemServicoSummaryCards";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { DataTable, ColumnDef } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// Libs & Utils
import { useDebounce } from "@/hooks/useDebounce";
import { useConfirmationDialogStore } from "@/stores/useConfirmationDialogStore";
import { formatCurrency, getStatusBadgeClasses, cn } from '@/lib/utils';

const ITEMS_PER_PAGE = 5;

const StatusBadge = ({ status }: { status: StatusOs | undefined | null }) => {
  if (!status) {
    return <Badge className={cn("font-medium justify-center text-xs", getStatusBadgeClasses('slate'))}>Sem Status</Badge>;
  }
  return <Badge className={cn("font-medium justify-center text-xs", getStatusBadgeClasses(status.cor))}>{status.status}</Badge>;
};

export default function OrdensServico() {
  const queryClient = useQueryClient();
  const showConfirmationDialog = useConfirmationDialogStore((state) => state.show);

  // UI Control States
  const [isOsDialogOpen, setIsOsDialogOpen] = useState(false);
  const [isPagamentoDialogOpen, setIsPagamentoDialogOpen] = useState(false);
  
  // Filter and Pagination States
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<string>("todos");
  const [currentPage, setCurrentPage] = useState(1);

  const [ordemSelecionada, setOrdemSelecionada] = useState<OrdemServicoComJoins | null>(null);

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm, filtroStatus]);

  // Queries
  const { data: result, isLoading: isLoadingOrdens, isError: ordensError, refetch } = useQuery({
    queryKey: ['ordensServico', debouncedSearchTerm, filtroStatus, currentPage],
    queryFn: () => ordemServicoService.getPaged(
      currentPage,
      ITEMS_PER_PAGE,
      debouncedSearchTerm,
      'nome_cliente', 
      filtroStatus === 'todos' ? undefined : filtroStatus
    ),
    keepPreviousData: true,
  });

  const { data: summaryData, isLoading: isLoadingSummary } = useQuery<OrdemServicoSummary, Error>({
      queryKey: ['ordemServicoSummary', debouncedSearchTerm, filtroStatus],
      queryFn: () => ordemServicoService.getSummary(
          debouncedSearchTerm,
          filtroStatus === 'todos' ? undefined : filtroStatus
      ),
      staleTime: 1000 * 60, // 1 minuto
  });

  const { data: statusOptions = [], isLoading: isLoadingStatus } = useStatusOs();

  // Mutations
  const deleteMutation = useMutation({
    mutationFn: (id: string) => ordemServicoService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ordensServico'] });
      queryClient.invalidateQueries({ queryKey: ['ordemServicoSummary'] });
      toast.success("Ordem de Serviço excluída com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao excluir OS", { description: error.message });
    },
  });

  const confirmarEntregaMutation = useMutation({
    mutationFn: (ordem: OrdemServicoComJoins) => ordemServicoService.confirmarEntrega(ordem),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['ordensServico'] });
      queryClient.invalidateQueries({ queryKey: ['ordemServicoSummary'] });
      const statusName = data.status?.status || 'novo status';
      toast.success(`Entrega da OS #${data.os_number} confirmada!`, {
        description: `O status foi atualizado para "${statusName}".`
      });
    },
    onError: (error) => {
      toast.error("Erro ao confirmar entrega", { description: error.message });
    },
  });

  // Event Handlers
  const handleNovaOrdem = useCallback(() => {
    setOrdemSelecionada(null);
    setIsOsDialogOpen(true);
  }, []);

  const handleVerOuEditar = useCallback((ordem: OrdemServicoComJoins) => {
    setOrdemSelecionada(ordem);
    setIsOsDialogOpen(true);
  }, []);

  const handleAbrirRegistroPagamento = useCallback((ordem: OrdemServicoComJoins) => {
    setOrdemSelecionada(ordem);
    setIsPagamentoDialogOpen(true);
  }, []);
  
  const handleAbrirConfirmacaoExclusao = useCallback((ordem: OrdemServicoComJoins) => {
    showConfirmationDialog({
        title: `Excluir OS #${ordem.os_number}?`,
        description: "Esta ação não pode ser desfeita e a OS será removida permanentemente.",
        confirmText: "Sim, Excluir",
        variant: "destructive",
        onConfirm: () => deleteMutation.mutate(ordem.id),
    });
  }, [deleteMutation, showConfirmationDialog]);

  const handleAbrirConfirmacaoEntrega = useCallback((ordem: OrdemServicoComJoins) => {
    const temDebito = (ordem.valor_restante ?? 0) > 0;
    showConfirmationDialog({
        title: `Confirmar Entrega da OS #${ordem.os_number}?`,
        description: temDebito 
            ? `A OS possui um saldo devedor de ${formatCurrency(ordem.valor_restante)}. O status será alterado para "Pendente".`
            : `O pagamento da OS está completo. O status será alterado para "Concluído".`,
        confirmText: "Sim, Confirmar Entrega",
        onConfirm: () => confirmarEntregaMutation.mutate(ordem),
    });
  }, [confirmarEntregaMutation, showConfirmationDialog]);

  // Memoized Data
  const ordensNestaPagina = useMemo(() => result?.data ?? [], [result]);
  const totalPages = useMemo(() => {
    const totalCount = result?.count ?? 0;
    return Math.ceil(totalCount / ITEMS_PER_PAGE);
  }, [result]);

  const columns = useMemo((): ColumnDef<OrdemServicoComJoins>[] => [
    {
        accessorKey: 'os_number',
        header: 'OS#',
        cell: ({ row }) => <span className="font-mono">{row.original.os_number}</span>,
    },
    {
        accessorKey: 'cliente.nome',
        header: 'Cliente',
        cell: ({ row }) => {
            const name = row.original.cliente?.nome || 'N/A';
            const truncatedName = name.length > 20 ? `${name.substring(0, 20)}...` : name;
            return (
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger><p>{truncatedName}</p></TooltipTrigger>
                        {name.length > 20 && <TooltipContent><p>{name}</p></TooltipContent>}
                    </Tooltip>
                </TooltipProvider>
            );
        },
    },
    {
        accessorKey: 'created_at',
        header: 'Data',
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
        cellClassName: 'text-right font-medium text-blue-400 tabular-nums',
    },
    {
        accessorKey: 'valor_pago',
        header: 'Valor Pago',
        cell: ({ row }) => formatCurrency(row.original.valor_pago ?? 0),
        headerClassName: 'text-right',
        cellClassName: 'text-right font-medium text-green-400 tabular-nums',
    },
    {
        accessorKey: 'valor_restante',
        header: 'Saldo Devedor',
        cell: ({ row }) => {
            const saldo = row.original.valor_restante ?? 0;
            const cor = saldo > 0 ? 'text-red-500' : 'text-green-500';
            return <span className={cn('font-bold tabular-nums', cor)}>{formatCurrency(saldo)}</span>;
        },
        headerClassName: 'text-right',
        cellClassName: 'text-right',
    },
    {
      id: 'actions',
      header: 'Ações',
      headerClassName: 'sticky right-0 text-right bg-transparent z-10 pr-4',
      cellClassName: 'sticky right-0 py-1.5 px-2 bg-card z-10',
      cell: ({ row }) => {
        const ordem = row.original;
        const isFinalizada = ordem.status?.is_finalizado ?? false;
        const isEntregue = ordem.status?.is_entregue ?? false;
        const temDebito = (ordem.valor_restante ?? 0) > 0;

        return (
            <div className="flex gap-1 justify-end items-center">
                {!isEntregue && (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" onClick={() => handleAbrirConfirmacaoEntrega(ordem)} className="h-8 w-8 text-green-500 hover:text-green-400">
                                    <PackageCheck className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Confirmar Entrega</p></TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}
              {temDebito && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={() => handleAbrirRegistroPagamento(ordem)} className="h-8 w-8 text-yellow-500 hover:text-yellow-400">
                        <DollarSign className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>Registrar Pagamento</p></TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleVerOuEditar(ordem)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent><p>Ver / Editar OS</p></TooltipContent>
                </Tooltip>
              </TooltipProvider>
              {!isFinalizada && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleAbrirConfirmacaoExclusao(ordem)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>Excluir OS</p></TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
        );
      },
    },
  ], [handleAbrirRegistroPagamento, handleVerOuEditar, handleAbrirConfirmacaoExclusao, handleAbrirConfirmacaoEntrega]);

  const isLoading = isLoadingOrdens || isLoadingStatus || isLoadingSummary;

  if (ordensError) {
    return <ErrorState title="Erro ao Carregar Ordens" description="Houve um problema ao buscar os dados. Tente novamente." onRetry={refetch} />;
  }

  return (
    <div className="flex flex-col gap-4 h-full">
      <PageHeader title="Ordens de Serviço" description="Gerencie todas as ordens de serviço" icon={ClipboardList}>
        <Button onClick={handleNovaOrdem} variant="cyber">
          <Plus className="h-4 w-4 mr-2" />
          Nova OS
        </Button>
      </PageHeader>

      <OrdemServicoFilters 
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filtroStatus={filtroStatus}
        setFiltroStatus={setFiltroStatus}
        statusOptions={statusOptions}
      />

      <OrdemServicoSummaryCards summary={summaryData} isLoading={isLoadingSummary} />

      <DataTable
        className="flex-grow" // ✅ Crescer para preencher o espaço
        columns={columns}
        data={ordensNestaPagina}
        isLoading={isLoading}
        minRows={5}
        pagination={{ currentPage, totalPages, onPageChange: setCurrentPage }}
        emptyState={<EmptyState icon={ClipboardList} title="Nenhuma Ordem de Serviço Encontrada" description={searchTerm || filtroStatus !== "todos" ? "Nenhuma OS corresponde aos filtros. Tente ajustá-los." : "Clique em \"Nova OS\" para começar."} />}
      />
      
      <OrdemServicoDialog
        isOpen={isOsDialogOpen}
        onOpenChange={(isOpen) => {
          setIsOsDialogOpen(isOpen);
          if (!isOpen) {
            queryClient.invalidateQueries({ queryKey: ['ordemServicoSummary'] });
          }
        }}
        ordemServicoId={ordemSelecionada?.id ?? null}
      />

      <RegistrarPagamentoDialog 
        isOpen={isPagamentoDialogOpen}
        onOpenChange={(isOpen) => {
          setIsPagamentoDialogOpen(isOpen);
          if (!isOpen) {
            queryClient.invalidateQueries({ queryKey: ['ordemServicoSummary'] });
          }
        }}
        ordemServico={ordemSelecionada}
      />
    </div>
  );
}
