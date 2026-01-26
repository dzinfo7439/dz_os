
import { useState, useMemo, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Edit, Trash2, DollarSign, ShoppingBasket, TrendingDown, TrendingUp, Sigma, Search, Filter } from "lucide-react";

import { PageHeader } from "@/components/PageHeader";
import { DataTable, ColumnDef } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { gastoService, GASTO_CATEGORIAS } from "@/services/gastoService";
import type { Gasto } from "@/services/gastoService";

import { formatCurrency } from "@/lib/utils";
import { useGetGastos } from "@/hooks/useGastos";
import { useDebounce } from "@/hooks/useDebounce";
import { EmptyState } from "@/components/ui/EmptyState";
import { GastosDialog } from "@/components/gastos/GastosDialog";
import { useConfirmationDialogStore } from "@/stores/useConfirmationDialogStore";

const ITEMS_PER_PAGE = 5;

export default function Gastos() {
  const queryClient = useQueryClient();
  const { data: gastos, isLoading } = useGetGastos();
  const showConfirmationDialog = useConfirmationDialogStore((state) => state.show);

  const [isDialogOpen, setDialogOpen] = useState(false);
  const [gasto, setGasto] = useState<Gasto | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("todas");

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm, categoriaFiltro]);

  const deleteMutation = useMutation({
    mutationFn: gastoService.deleteGasto,
    onSuccess: () => {
      toast.success("Gasto excluído com sucesso!");
      queryClient.invalidateQueries({ queryKey: ['gastos'] });
    },
    onError: (error) => {
      toast.error("Erro ao excluir o gasto.", { description: error.message });
    },
  });

  const handleAdd = () => {
    setGasto(null);
    setDialogOpen(true);
  };

  const handleEdit = (gasto: Gasto) => {
    setGasto(gasto);
    setDialogOpen(true);
  };

  const handleDelete = (gasto: Gasto) => {
    showConfirmationDialog({
      title: "Confirmar Exclusão",
      description: `Tem certeza de que deseja excluir o gasto "${gasto.descricao}"? Esta ação não pode ser desfeita.`,
      onConfirm: () => deleteMutation.mutate(gasto.id),
    });
  };

  const getCategoriaStyles = (categoria: string | null | undefined) => {
    switch (categoria) {
      case GASTO_CATEGORIAS.ESSENCIAL:
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case GASTO_CATEGORIAS.SUPERFLUO:
        return "bg-orange-500/10 text-orange-500 border-orange-500/20";
      case GASTO_CATEGORIAS.INVESTIMENTO:
        return "bg-green-500/10 text-green-500 border-green-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
  };

  const columns: ColumnDef<Gasto>[] = [
    { 
      accessorKey: "descricao", 
      header: "Descrição",
      cellClassName: "py-1.5",
    },
    {
      accessorKey: "categoria",
      header: "Categoria",
      headerClassName: "w-[180px] text-center",
      cellClassName: "py-1.5",
      cell: ({ row }) => {
        const categoria = row.original.categoria;
        const styles = getCategoriaStyles(categoria);
        return <div className="flex justify-center"><span className={`px-2 py-1 text-xs font-semibold rounded-full ${styles}`}>{categoria || 'N/A'}</span></div>;
      },
    },
    { 
        accessorKey: "valor", 
        header: "Valor", 
        headerClassName: "w-[150px] text-right",
        cellClassName: "py-1.5",
        cell: ({ row }) => <div className="text-right font-medium text-blue-400 tabular-nums">{formatCurrency(row.original.valor)}</div>
    },
    { 
      accessorKey: "data", 
      header: "Data", 
      headerClassName: "w-[120px] text-center",
      cellClassName: "py-1.5",
      cell: ({ row }) => <div className="text-center tabular-nums">{row.original.data ? format(new Date(row.original.data), "dd/MM/yyyy", { locale: ptBR }) : 'N/A'}</div> 
    },
    {
      id: "actions",
      header: "Ações",
      headerClassName: "w-[100px] text-right",
      cellClassName: "py-1.5",
      cell: ({ row }) => {
        const gasto = row.original;
        return (
          <TooltipProvider>
            <div className="flex gap-1 items-center justify-end">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-blue-500" onClick={() => handleEdit(gasto)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent><p>Editar Gasto</p></TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-red-500" onClick={() => handleDelete(gasto)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent><p>Excluir Gasto</p></TooltipContent>
              </Tooltip>
            </div>
          </TooltipProvider>
        );
      },
    },
  ];

  const filteredGastos = useMemo(() => {
    if (!gastos) return [];
    return gastos.filter((gasto) => {
      const searchMatch = debouncedSearchTerm
        ? gasto.descricao.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
        : true;
      const categoryMatch =
        categoriaFiltro && categoriaFiltro !== 'todas'
          ? gasto.categoria === categoriaFiltro
          : true;
      return searchMatch && categoryMatch;
    });
  }, [gastos, debouncedSearchTerm, categoriaFiltro]);

  const monthlyTotals = useMemo(() => {
    const totals = { essencial: 0, superfluo: 0, investimento: 0, totalGeral: 0 };
    if (!gastos) return totals;

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    gastos.forEach((gasto) => {
      const gastoDate = new Date(gasto.data);
      if (gastoDate.getMonth() === currentMonth && gastoDate.getFullYear() === currentYear) {
        totals.totalGeral += gasto.valor;
        switch (gasto.categoria) {
          case GASTO_CATEGORIAS.ESSENCIAL: totals.essencial += gasto.valor; break;
          case GASTO_CATEGORIAS.SUPERFLUO: totals.superfluo += gasto.valor; break;
          case GASTO_CATEGORIAS.INVESTIMENTO: totals.investimento += gasto.valor; break;
        }
      }
    });
    return totals;
  }, [gastos]);

  const totalPages = Math.ceil((filteredGastos?.length || 0) / ITEMS_PER_PAGE);
  
  const gastosNestaPagina = useMemo(() => {
    if (!filteredGastos) return [];
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredGastos.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredGastos, currentPage]);

  return (
    <div className="flex flex-col gap-4 h-full">
      <PageHeader 
        title="Gestão de Gastos" 
        description="Registre e acompanhe as despesas do seu negócio" 
        icon={DollarSign}
      >
        <Button onClick={handleAdd}>Adicionar Gasto</Button>
      </PageHeader>

      <Card className="card-glass">
        <CardContent className="px-4 py-2">
            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input
                            placeholder="Buscar por descrição..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 w-full"
                        />
                    </div>
                </div>
                <div className="w-full md:w-56">
                    <Select value={categoriaFiltro} onValueChange={setCategoriaFiltro}>
                        <SelectTrigger>
                            <Filter className="h-4 w-4 mr-2" />
                            <SelectValue placeholder="Filtrar por categoria" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="todas">Todas as Categorias</SelectItem>
                            {Object.values(GASTO_CATEGORIAS).map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="h-full card-glass hover:border-blue-400/50 transition-colors">
            <CardContent className="p-4 relative flex items-center h-full">
                <ShoppingBasket className="h-4 w-4 text-blue-400/70 absolute top-4 right-4" />
                <div>
                    <div className="text-2xl font-bold text-blue-400">{formatCurrency(monthlyTotals.essencial)}</div>
                    <div className="text-xs text-muted-foreground">Essencial (Mês)</div>
                </div>
            </CardContent>
        </Card>
        <Card className="h-full card-glass hover:border-orange-400/50 transition-colors">
            <CardContent className="p-4 relative flex items-center h-full">
                <TrendingDown className="h-4 w-4 text-orange-400/70 absolute top-4 right-4" />
                <div>
                    <div className="text-2xl font-bold text-orange-400">{formatCurrency(monthlyTotals.superfluo)}</div>
                    <div className="text-xs text-muted-foreground">Supérfluo (Mês)</div>
                </div>
            </CardContent>
        </Card>
        <Card className="h-full card-glass hover:border-green-400/50 transition-colors">
            <CardContent className="p-4 relative flex items-center h-full">
                <TrendingUp className="h-4 w-4 text-green-400/70 absolute top-4 right-4" />
                <div>
                    <div className="text-2xl font-bold text-green-400">{formatCurrency(monthlyTotals.investimento)}</div>
                    <div className="text-xs text-muted-foreground">Investimento (Mês)</div>
                </div>
            </CardContent>
        </Card>
        <Card className="h-full card-glass hover:border-red-400/50 transition-colors">
            <CardContent className="p-4 relative flex items-center h-full">
                <Sigma className="h-4 w-4 text-red-400/70 absolute top-4 right-4" />
                <div>
                    <div className="text-2xl font-bold text-red-400">{formatCurrency(monthlyTotals.totalGeral)}</div>
                    <div className="text-xs text-muted-foreground">Total de Gastos (Mês)</div>
                </div>
            </CardContent>
        </Card>
      </div>

      <DataTable
        className="flex-grow"
        columns={columns}
        data={gastosNestaPagina}
        isLoading={isLoading}
        pagination={{
          currentPage,
          totalPages,
          onPageChange: setCurrentPage,
        }}
        emptyState={
          <EmptyState
            icon={DollarSign}
            title={searchTerm || categoriaFiltro !== 'todas' ? "Nenhum Gasto Encontrado" : "Nenhum Gasto Registrado"}
            description={searchTerm || categoriaFiltro !== 'todas'
                ? "Nenhum gasto corresponde aos filtros aplicados."
                : "Adicione um novo gasto para começar a monitorar suas despesas."}
          />
        }
        minRows={ITEMS_PER_PAGE}
      />

      <GastosDialog
        isOpen={isDialogOpen}
        onOpenChange={setDialogOpen}
        gasto={gasto}
      />

    </div>
  );
}
