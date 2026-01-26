
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { DollarSign, RefreshCw } from "lucide-react";
import { useFinancialReport } from "@/hooks/useRelatorio";
import { formatCurrency } from "@/lib/utils";
import { FinancialReportSkeleton } from "@/components/skeletons/FinancialReportSkeleton";
import { ErrorState } from "@/components/ui/ErrorState";

export default function RelatorioFinanceiro() {
  const { data, isLoading, isError, refetch } = useFinancialReport();

  const renderContent = () => {
    if (isLoading) {
      return <FinancialReportSkeleton />;
    }

    if (isError) {
      return <ErrorState title="Erro ao Carregar Relatório" description="Houve um problema ao buscar os dados financeiros. Tente novamente." onRetry={refetch} />;
    }

    if (!data) {
      return null; // Ou um estado vazio se preferir
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="card-glass">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Total Faturado</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-400">{formatCurrency(data.total_faturado)}</p>
          </CardContent>
        </Card>

        <Card className="card-glass">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Total Pago</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-cyan-400">{formatCurrency(data.total_pago)}</p>
          </CardContent>
        </Card>

        <Card className="card-glass">
          <CardHeader>
            <CardTitle className="text-sm text-muted-foreground">Total Restante</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-orange-400">{formatCurrency(data.total_restante)}</p>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <PageHeader
        title="Relatório Financeiro"
        description="Resumo das receitas, despesas e lucros da sua operação."
        icon={DollarSign}
      >
        <Button onClick={() => refetch()} disabled={isLoading} variant="outline">
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Atualizar Dados
        </Button>
      </PageHeader>
      
      {renderContent()}
    </div>
  );
}
