import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { OrdemServicoSummary } from "@/services/ordemServicoService";
import { formatCurrency } from "@/lib/utils";
import { ClipboardList, PackageCheck, CheckCircle, DollarSign } from "lucide-react";

interface OrdemServicoSummaryCardsProps {
  summary: OrdemServicoSummary | undefined;
  isLoading?: boolean;
}

const SummaryCardSkeleton = () => <Skeleton className="h-[76px] w-full" />;

export function OrdemServicoSummaryCards({ summary, isLoading = false }: OrdemServicoSummaryCardsProps) {

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCardSkeleton />
        <SummaryCardSkeleton />
        <SummaryCardSkeleton />
        <SummaryCardSkeleton />
      </div>
    );
  }

  const {
    totalAbertas = 0,
    totalAguardandoRetirada = 0,
    totalConcluidas = 0,
    totalAReceber = 0,
  } = summary || {};

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="h-full card-glass hover:border-blue-400/50 transition-colors">
        <CardContent className="p-4 relative flex items-center h-full">
          <ClipboardList className="h-4 w-4 text-blue-400/70 absolute top-4 right-4" />
          <div>
            <div className="text-2xl font-bold text-blue-400">{totalAbertas}</div>
            <div className="text-xs text-muted-foreground">Abertas</div>
          </div>
        </CardContent>
      </Card>
      
      <Card className="h-full card-glass hover:border-orange-400/50 transition-colors">
        <CardContent className="p-4 relative flex items-center h-full">
          <PackageCheck className="h-4 w-4 text-orange-400/70 absolute top-4 right-4" />
          <div>
            <div className="text-2xl font-bold text-orange-400">{totalAguardandoRetirada}</div>
            <div className="text-xs text-muted-foreground">Aguardando Retirada</div>
          </div>
        </CardContent>
      </Card>

      <Card className="h-full card-glass hover:border-green-400/50 transition-colors">
        <CardContent className="p-4 relative flex items-center h-full">
          <CheckCircle className="h-4 w-4 text-green-400/70 absolute top-4 right-4" />
          <div>
            <div className="text-2xl font-bold text-green-400">{totalConcluidas}</div>
            <div className="text-xs text-muted-foreground">Concluídas</div>
          </div>
        </CardContent>
      </Card>

      <Card className="h-full card-glass hover:border-red-400/50 transition-colors">
        <CardContent className="p-4 relative flex items-center h-full">
          <DollarSign className="h-4 w-4 text-red-400/70 absolute top-4 right-4" />
          <div>
            <div className="text-2xl font-bold text-red-400">
              {formatCurrency(totalAReceber)}
            </div>
            <div className="text-xs text-muted-foreground">A Receber</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
