import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/PageHeader";
import { FileSignature } from "lucide-react";

function RelatorioServicos() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['relatorioServicos'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_relatorio_servicos_realizados');
      if (error) {
        toast.error('Erro ao buscar serviços', { description: error.message });
        throw error;
      }
      return data;
    },
    staleTime: 1000 * 60 * 5 // 5 minutos
  });

  return (
    <div className="flex flex-col h-full gap-4">
        <PageHeader
                title="Relatório de Serviços Populares"
                description="Quais serviços são mais requisitados"
                icon={FileSignature}
            />
        <Card className="card-glass">
            <CardContent className="space-y-4">
                <Button onClick={() => refetch()} disabled={isLoading} className="btn-gradient-cyber">
                    {isLoading ? 'Carregando...' : 'Atualizar Dados'}
                </Button>
                
                <div className="overflow-x-auto">
                    <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Serviço</TableHead>
                        <TableHead>Quantidade Realizada</TableHead>
                        <TableHead>Valor Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data?.map((servico) => (
                        <TableRow key={servico.nome}>
                            <TableCell className="font-medium">{servico.nome}</TableCell>
                            <TableCell>{servico.quantidade_realizada}</TableCell>
                            <TableCell>
                            {servico.valor_total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}

export default RelatorioServicos;