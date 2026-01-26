
import { useState, useCallback } from "react";
import { useGeneralReport } from "@/hooks/useRelatorio";
import type { ReportFilters, ReportData } from "@/services/relatorioService";

const initialFiltersState: ReportFilters = {
  clienteId: null,
  statusId: null,
  dataInicio: null,
  dataFim: null,
  apenasPendentes: false,
};

const PAGE_SIZE = 4;

export function useRelatorioGeral() {
  const [filters, setFilters] = useState<ReportFilters>(initialFiltersState);
  const [isReportEnabled, setIsReportEnabled] = useState(false);
  const [page, setPage] = useState(1);

  const queryFilters = {
    ...filters,
    page,
    pageSize: PAGE_SIZE,
  };

  // A query é gerenciada apenas pelo react-query, baseada na queryKey e na flag `enabled`.
  const { data, isLoading: isLoadingReport, isError: isErrorReport } = useGeneralReport(queryFilters, isReportEnabled);

  const reportData = data as ReportData | null;
  const totalPages = reportData?.total ? Math.ceil(reportData.total / PAGE_SIZE) : 0;

  // Aciona o relatório apenas habilitando a query.
  const handleGenerateReport = useCallback(() => {
    if (page !== 1) setPage(1);
    setIsReportEnabled(true);
  }, [page]);

  // Limpa os filtros e desabilita a exibição dos resultados.
  const handleClearFilters = useCallback(() => {
    setFilters(initialFiltersState);
    setPage(1);
    setIsReportEnabled(false);
  }, []);

  const handleFilterChange = useCallback(<K extends keyof ReportFilters>(key: K, value: ReportFilters[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  // A mudança de página atualiza o estado. O react-query detecta a mudança na queryKey e busca os novos dados.
  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  return {
    filters,
    isReportEnabled,
    page,
    reportData,
    isLoadingReport,
    isErrorReport,
    totalPages,
    handleGenerateReport,
    handleClearFilters,
    handleFilterChange,
    handlePageChange,
    pageSize: PAGE_SIZE,
  };
}
