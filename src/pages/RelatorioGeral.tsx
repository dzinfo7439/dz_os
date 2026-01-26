
import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Filter, RotateCcw, BarChart3, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Combobox } from "@/components/ui/Combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { PageHeader } from "@/components/PageHeader";
import { useReportFilters, useGeneralReport } from "@/hooks/useRelatorio";
import { ReportFilters, GeneralReportData } from "@/services/relatorioService";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DataTable, ColumnDef } from "@/components/ui/DataTable";
import { formatCurrency } from "@/lib/utils";

const PAGE_SIZE = 10;

const initialFiltersState: ReportFilters = {
  clienteId: undefined,
  statusId: undefined,
  dataInicio: undefined,
  dataFim: undefined,
  apenasPendentes: false,
};

export default function RelatorioGeral() {
  const [filters, setFilters] = useState<ReportFilters>(initialFiltersState);
  const [isReportEnabled, setIsReportEnabled] = useState(false);
  const [page, setPage] = useState(1);

  const { data: filterData, isLoading: isLoadingFilters, isError: isErrorFilters } = useReportFilters();
  const { data: reportData, isLoading: isLoadingReport, isError: isErrorRepor, refetch } = useGeneralReport(filters, isReportEnabled);

  const handleGenerateReport = () => {
    setPage(1);
    setIsReportEnabled(true);
    refetch();
  };

  const handleClearFilters = () => {
    setFilters(initialFiltersState);
    setIsReportEnabled(false);
  };

  const handleFilterChange = <K extends keyof ReportFilters>(key: K, value: ReportFilters[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const paginatedData = useMemo(() => {
    if (!reportData) return [];
    const startIndex = (page - 1) * PAGE_SIZE;
    return reportData.slice(startIndex, startIndex + PAGE_SIZE);
  }, [reportData, page]);

  const totalPages = useMemo(() => {
    if (!reportData) return 0;
    return Math.ceil(reportData.length / PAGE_SIZE);
  }, [reportData]);

  const columns = useMemo((): ColumnDef<GeneralReportData>[] => [
    {
      accessorKey: 'os_number',
      header: 'OS',
      cell: (row) => <span className="font-medium">#{row.os_number}</span>,
    },
    {
      accessorKey: 'data_os',
      header: 'Data',
      cell: (row) => new Date(row.data_os).toLocaleDateString("pt-BR", { timeZone: 'UTC' }),
    },
    {
      accessorKey: 'cliente',
      header: 'Cliente',
      cell: (row) => row.clientes?.nome || 'N/A',
    },
    {
      accessorKey: 'valor_total',
      header: 'Total',
      headerClassName: 'text-right',
      cellClassName: 'text-primary font-semibold text-right',
      cell: (row) => formatCurrency(row.valor_total || 0),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: (row) => row.status_os?.status || 'N/A',
    },
  ], []);

  return (
    <div className="flex flex-col h-full gap-4">
      <PageHeader
        title="Relatório Geral de OS"
        description="Filtre e analise os dados das Ordens de Serviço"
        icon={BarChart3}
      />

      <Card className="card-glass">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Filter className="h-5 w-5" />
            Filtros do Relatório
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Label>Cliente</Label>
              <Combobox
                options={(filterData?.clientes || []).map(c => ({ value: c.id, label: c.nome }))}
                value={filters.clienteId || ""}
                onSelect={(value) => handleFilterChange('clienteId', value)}
                placeholder="Todos os clientes..."
                searchPlaceholder="Buscar cliente..."
                emptyPlaceholder={isLoadingFilters ? "Carregando..." : "Nenhum cliente."}
                disabled={isLoadingFilters || isErrorFilters}
              />
            </div>
            <div className="lg:col-span-1">
              <Label>Status OS</Label>
              <Combobox
                options={(filterData?.statusOptions || []).map(s => ({ value: s.id, label: s.status }))}
                value={filters.statusId || ""}
                onSelect={(value) => handleFilterChange('statusId', value)}
                placeholder="Todos os status..."
                searchPlaceholder="Buscar status..."
                emptyPlaceholder={isLoadingFilters ? "Carregando..." : "Nenhum status."}
                disabled={isLoadingFilters || isErrorFilters}
              />
            </div>
            <div>
              <Label>Data Início</Label>
              <DatePicker date={filters.dataInicio ? new Date(filters.dataInicio) : undefined} setDate={(date) => handleFilterChange('dataInicio', date)} />
            </div>
            <div>
              <Label>Data Fim</Label>
              <DatePicker date={filters.dataFim ? new Date(filters.dataFim) : undefined} setDate={(date) => handleFilterChange('dataFim', date)} />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center space-x-2">
                <Checkbox id="apenas-pendentes" checked={filters.apenasPendentes} onCheckedChange={checked => handleFilterChange('apenasPendentes', !!checked)} />
                <Label htmlFor="apenas-pendentes">Mostrar apenas com valor restante</Label>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleGenerateReport} variant="cyber" disabled={isLoadingReport}>
                {isLoadingReport ? 'Gerando...' : 'Gerar Relatório'}
              </Button>
              <Button onClick={handleClearFilters} variant="outline">
                <RotateCcw className="h-4 w-4 mr-2" />
                Limpar Filtros
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="card-glass flex-grow flex flex-col">
        <CardHeader>
          <CardTitle className="text-foreground">Resultados ({reportData?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent className="flex-grow flex flex-col p-0 rounded-b-lg overflow-hidden">
            {!isReportEnabled ? (
                <div className="flex-grow flex items-center justify-center">
                    <EmptyState icon={BarChart3} title="Gerar Relatório" description="Selecione os filtros desejados e clique em 'Gerar Relatório' para ver os dados." />
                </div>
            ) : isErrorRepor ? (
                <div className="flex-grow flex items-center justify-center">
                    <ErrorState title="Erro ao Carregar Relatório" description="Ocorreu um erro ao buscar os dados. Tente novamente mais tarde." onRetry={handleGenerateReport} />
                </div>
            ) : (
                <DataTable
                    columns={columns}
                    data={paginatedData}
                    isLoading={isLoadingReport}
                    pagination={{
                        currentPage: page,
                        totalPages,
                        onPageChange: setPage,
                    }}
                    emptyState={
                        <EmptyState icon={Search} title="Nenhum Resultado" description="Nenhum registro foi encontrado para os filtros aplicados." />
                    }
                />
            )}
        </CardContent>
      </Card>
    </div>
  );
}
