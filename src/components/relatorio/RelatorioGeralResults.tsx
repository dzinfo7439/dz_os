
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { OrdemServico, ReportData } from "@/services/relatorioService";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { Pagination } from "@/components/ui/pagination";

interface RelatorioGeralResultsProps {
  reportData: ReportData | null;
  isLoading: boolean;
  isError: boolean;
  isReportEnabled: boolean;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  pageSize: number;
}

export function RelatorioGeralResults({ 
  reportData, 
  isLoading, 
  isError, 
  isReportEnabled,
  page,
  totalPages,
  onPageChange,
  onRetry,
  pageSize
}: RelatorioGeralResultsProps) {

  if (isLoading) {
    return <TableSkeleton numRows={pageSize} numCols={6} />;
  }

  if (isError) {
    return <ErrorState onRetry={onRetry} message="Erro ao gerar o relatório. Tente novamente." />;
  }

  if (!isReportEnabled) {
    return (
      <EmptyState 
        message='Selecione os filtros e clique em "Gerar Relatório" para ver os resultados.'
      />
    );
  }

  if (!reportData || reportData.ordens.length === 0) {
    return <EmptyState message="Nenhuma ordem de serviço encontrada para os filtros selecionados." />;
  }

  const { ordens, total, totalPendente } = reportData;

  return (
    <div className="flex flex-col gap-4 h-full">
      <Card className="card-glass flex-grow">
        <CardHeader>
          <CardTitle>Resultados ({reportData.ordens.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[300px] w-full">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Data</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Valor Restante</TableHead>
                  <TableHead>Técnico</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ordens.map((os: OrdemServico) => (
                  <TableRow key={os.id}>
                    <TableCell>{os.cliente_nome}</TableCell>
                    <TableCell><Badge variant="outline">{os.status}</Badge></TableCell>
                    <TableCell className="text-right">{formatDate(os.data_entrada)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(os.total)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(os.valor_restante)}</TableCell>
                    <TableCell>{os.tecnico_nome}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <Pagination 
          currentPage={page}
          totalPages={totalPages}
          onPageChange={onPageChange}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Alert variant="success">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Total Faturado</AlertTitle>
          <AlertDescription>
            {formatCurrency(total)}
          </AlertDescription>
        </Alert>
        <Alert variant="destructive">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Total Pendente</AlertTitle>
          <AlertDescription>
            {formatCurrency(totalPendente)}
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
