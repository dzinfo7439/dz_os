import { useQuery } from "@tanstack/react-query";
import { relatorioService, ReportFilters } from "@/services/relatorioService";
import { useMemo } from "react";

export function useReportFilters() {
  return useQuery({
    queryKey: ['reportFilters'],
    queryFn: relatorioService.getFilterOptions,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
}

export function useGeneralReport(filters: ReportFilters, enabled: boolean) {
  return useQuery({
    queryKey: ['relatorioGeral', filters],
    queryFn: () => relatorioService.getGeneralReport(filters),
    enabled: enabled,
  });
}

export function useFinancialReport() {
    return useQuery({
        queryKey: ['relatorioFinanceiro'],
        queryFn: relatorioService.getFinancialReport,
        staleTime: 1000 * 60 * 5, // 5 minutos
    });
}

export function useClientReport() {
    const queryInfo = useQuery({
        queryKey: ['relatorioClientes'],
        queryFn: relatorioService.getClientReport,
        staleTime: 1000 * 60 * 5, // Cache de 5 minutos
    });

    const sortedClientes = useMemo(() => {
        if (!queryInfo.data) return [];
        return [...queryInfo.data].sort((a, b) => b.total_valor - a.total_valor);
    }, [queryInfo.data]);

    return {
        ...queryInfo,
        data: sortedClientes,
    };
}
