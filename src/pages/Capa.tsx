import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClipboardList, AlertCircle, Calendar as CalendarIcon, CheckCircle, Plus, UserPlus, Home } from "lucide-react";
import { Link } from "react-router-dom";
import { DigitalClock } from "@/components/ui/DigitalClock";
import { cn, getStatusBadgeClasses, formatCurrency } from "@/lib/utils";
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { PageHeader } from "@/components/PageHeader";
import { CapaData } from "@/services/relatorioService";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { relatorioService } from "@/services/relatorioService";
import { toast } from "sonner";

const CapaLoadingSkeleton = () => (
  <div className="flex flex-col h-full gap-4">
    <PageHeader icon={Home} title="Bem-vindo!" description="carregando...">
      <div className="h-10 w-28 bg-gray-700 rounded-md animate-pulse" />
    </PageHeader>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-grow">
        <Card className="card-glass flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <AlertCircle className="h-5 w-5 text-orange-400" />
              Tarefas Urgentes
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-grow space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </CardContent>
          <CardFooter>
            <div className="w-4/5 mx-auto">
                <Skeleton className="h-10 w-full" />
            </div>
          </CardFooter>
        </Card>

        <Card className="card-glass flex flex-col">
          <CardHeader>
             <CardTitle className="flex items-center gap-2 text-foreground">
              <ClipboardList className="h-5 w-5 text-primary" />
              Últimas Ordens de Serviço
            </CardTitle>
          </CardHeader>
           <CardContent className="flex-grow space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </CardContent>
          <CardFooter>
             <div className="w-4/5 mx-auto">
                <Skeleton className="h-10 w-full" />
             </div>
          </CardFooter>
        </Card>
      </div>
  </div>
);

export default function Capa() {
  const { data: capaData, isLoading, isError, error } = useQuery<CapaData, Error>({
    queryKey: ['capaData'],
    queryFn: relatorioService.getCapaData,
    staleTime: 1000 * 60 * 5, // 5 minutos
    onError: (err) => {
      toast.error("Erro ao carregar dados da capa", { description: err.message });
    }
  });

  const tarefasUrgentes = [
    { id: 1, tarefa: "Contatar cliente sobre peça chegada", prioridade: "Alta" },
    { id: 2, tarefa: "Finalizar diagnóstico do notebook", prioridade: "Média" },
    { id: 3, tarefa: "Agendar entrega para cliente", prioridade: "Alta" }
  ];

  const currentDate = format(new Date(), "eeee, d 'de' MMMM 'de' yyyy", { locale: ptBR });

  if (isLoading) {
    return <CapaLoadingSkeleton />;
  }

  if (isError) {
    return <div className="p-8 text-destructive">{`Erro ao carregar dados da capa: ${error.message}`}</div>;
  }
  
  const kpis = capaData?.kpis;
  const ordensRecentes = capaData?.ordensRecentes || [];

  return (
    <div className="flex flex-col h-full gap-4">
      <PageHeader icon={Home} title="Bem-vindo!" description={currentDate}>
        <DigitalClock />
      </PageHeader>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="card-glass h-full hover:border-blue-400/50 transition-colors">
          <CardContent className="p-4 relative flex items-center h-full">
            <ClipboardList className="h-4 w-4 text-blue-400 absolute top-4 right-4" />
            <div>
              <div className="text-2xl font-bold text-blue-400">{kpis?.abertasHoje ?? 0}</div>
              <div className="text-xs text-muted-foreground">OS Abertas Hoje</div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-glass h-full hover:border-green-400/50 transition-colors">
          <CardContent className="p-4 relative flex items-center h-full">
            <CheckCircle className="h-4 w-4 text-green-400 absolute top-4 right-4" />
            <div>
              <div className="text-2xl font-bold text-green-400">{kpis?.finalizadasHoje ?? 0}</div>
              <div className="text-xs text-muted-foreground">OS Finalizadas Hoje</div>
            </div>
          </CardContent>
        </Card>
        
        <Button 
          asChild
          variant="cyber"
          className="h-full text-base group" 
        >
          <Link to="/ordens-servico" state={{ novaOS: true }}>
            <Plus className="h-6 w-6 mr-3 transition-transform group-hover:rotate-90" />
            Nova OS
          </Link>
        </Button>
        <Button 
          asChild
          variant="cyber"
          className="h-full text-base group" 
        >
          <Link to="/clientes" state={{ novoCliente: true }}>
            <UserPlus className="h-6 w-6 mr-3 transition-transform group-hover:scale-110" />
            Novo Cliente
          </Link>
        </Button>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-grow">
        <Card className="card-glass flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <AlertCircle className="h-5 w-5 text-orange-400" />
              Tarefas Urgentes
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-grow">
            <div className="space-y-3">
              {tarefasUrgentes.map((tarefa) => (
                <div key={tarefa.id} className="p-3 bg-background/50 rounded-lg border border-border/50">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 text-sm font-medium text-foreground">{tarefa.tarefa}</div>
                    <Badge className={cn("text-xs min-w-[5rem] justify-center pointer-events-none", getStatusBadgeClasses(tarefa.prioridade))}>
                      {tarefa.prioridade}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <div className="w-4/5 mx-auto">
              <Button 
                variant="cyber"
                className="w-full group"
              >
                <Plus className="h-4 w-4 mr-2 transition-transform group-hover:rotate-90" />
                Nova Tarefa
              </Button>
            </div>
          </CardFooter>
        </Card>

        <Card className="card-glass flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <ClipboardList className="h-5 w-5 text-primary" />
              Últimas Ordens de Serviço
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-grow">
            <div className="space-y-3">
              {ordensRecentes.length > 0 ? (
                ordensRecentes.slice(0, 4).map((ordem) => (
                  <div key={ordem.id} className="flex items-center justify-between gap-4 p-3 bg-background/50 rounded-lg border border-border/50">
                    <div className="flex-1 space-y-1">
                      <div className="font-medium text-foreground truncate">{ordem.cliente?.nome || 'Cliente não encontrado'}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <CalendarIcon className="h-3 w-3" />
                        <span>{new Date(ordem.created_at).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</span>
                        <span className="mx-1">•</span>
                        <span className="truncate">{ordem.equipamento_tipo || 'N/A'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge className={cn("font-medium text-xs justify-center min-w-[120px] pointer-events-none", getStatusBadgeClasses(ordem.status?.cor))}>
                        {ordem.status?.nome || 'N/A'} 
                      </Badge>
                      <div className="font-semibold text-primary text-sm w-[90px] text-right">
                        {formatCurrency(ordem.valor_total)}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  Nenhuma ordem de serviço recente.
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter>
             <div className="w-4/5 mx-auto">
               <Button 
                asChild
                 variant="cyber"
                 className="w-full group" 
               >
                <Link to="/ordens-servico">
                 Ver Todas as Ordens
                </Link>
               </Button>
             </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
