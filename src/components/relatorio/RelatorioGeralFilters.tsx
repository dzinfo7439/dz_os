
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Filter, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Combobox } from "@/components/ui/Combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { useReportFilters } from "@/hooks/useRelatorio";
import type { ReportFilters } from "@/services/relatorioService";

interface RelatorioGeralFiltersProps {
  filters: ReportFilters;
  onFilterChange: <K extends keyof ReportFilters>(key: K, value: ReportFilters[K]) => void;
  onGenerateReport: () => void;
  onClearFilters: () => void;
  isLoading: boolean;
}

export function RelatorioGeralFilters({ 
  filters, 
  onFilterChange, 
  onGenerateReport, 
  onClearFilters, 
  isLoading 
}: RelatorioGeralFiltersProps) {
  const { data: filterData, isLoading: isLoadingFilters, isError: isErrorFilters } = useReportFilters();

  return (
    <Card className="card-glass h-full">
      <CardHeader className="flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5" />
          <CardTitle className="text-foreground">Filtros do Relatório</CardTitle>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={onGenerateReport} variant="cyber" disabled={isLoading} size="sm">
            {isLoading ? 'Gerando...' : 'Gerar Relatório'}
          </Button>
          <Button onClick={onClearFilters} variant="outline" size="sm">
            <RotateCcw className="h-4 w-4 mr-2" />
            Limpar Filtros
          </Button>
        </div>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label>Cliente</Label>
            <Combobox
              options={(filterData?.clientes || []).map(c => ({ value: c.id, label: c.nome }))}
              value={filters.clienteId}
              onSelect={(value) => onFilterChange('clienteId', value)}
              placeholder="Todos os clientes..."
              searchPlaceholder="Buscar cliente..."
              emptyPlaceholder={isLoadingFilters ? "Carregando..." : "Nenhum cliente."}
              disabled={isLoadingFilters || isErrorFilters}
            />
          </div>
          <div className="space-y-2">
            <Label>Status OS</Label>
            <Combobox
              options={(filterData?.statusOptions || []).map(s => ({ value: s.id, label: s.status }))}
              value={filters.statusId}
              onSelect={(value) => onFilterChange('statusId', value)}
              placeholder="Todos os status..."
              searchPlaceholder="Buscar status..."
              emptyPlaceholder={isLoadingFilters ? "Carregando..." : "Nenhum status."}
              disabled={isLoadingFilters || isErrorFilters}
            />
          </div>
          <div className="space-y-2">
            <Label>Data Início</Label>
            <DatePicker date={filters.dataInicio} setDate={(date) => onFilterChange('dataInicio', date)} />
          </div>
          <div className="space-y-2">
            <Label>Data Fim</Label>
            <DatePicker date={filters.dataFim} setDate={(date) => onFilterChange('dataFim', date)} />
          </div>
        </div>
        <div className="flex items-center space-x-2 pt-6">
          <Checkbox id="apenas-pendentes" checked={filters.apenasPendentes} onCheckedChange={checked => onFilterChange('apenasPendentes', !!checked)} />
          <Label htmlFor="apenas-pendentes" className="cursor-pointer text-sm font-medium">Mostrar apenas com valor restante</Label>
        </div>
      </CardContent>
    </Card>
  );
}
