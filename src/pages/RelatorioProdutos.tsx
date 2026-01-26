import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/PageHeader";
import { TrendingUp } from "lucide-react";

function RelatorioProdutos() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['relatorioProdutos'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_relatorio_produtos_vendidos');
      if (error) {
        toast.error('Erro ao buscar produtos', { description: error.message });
        throw error;
      }
      return data;
    },
    staleTime: 1000 * 60 * 5 // 5 minutos
  });

  return (
    <div className="flex flex-col h-full gap-4">
        <PageHeader
            title="Relatório de Produtos Populares"
            description="Quais produtos têm maior saída"
            icon={TrendingUp}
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
                        <TableHead>Produto</TableHead>
                        <TableHead>Quantidade Vendida</TableHead>
                        <TableHead>Valor Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data?.map((produto) => (
                        <TableRow key={produto.nome}>
                            <TableCell className="font-medium">{produto.nome}</TableCell>
                            <TableCell>{produto.quantidade_vendida}</TableCell>
                            <TableCell>
                            {produto.valor_total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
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

export default RelatorioProdutos;