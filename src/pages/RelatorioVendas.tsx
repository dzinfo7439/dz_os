
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, TrendingUp } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/ui/PageHeader";
import { SalesReportData, relatorioService } from "@/services/relatorioService";

interface DisplayData {
  periodo: string;
  quantidade_os: number;
  total_vendas: number;
  ticket_medio: number;
}

const formatCurrency = (value: number) => {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

export default function RelatorioVendas() {
  const [ano, setAno] = useState<number>(new Date().getFullYear());
  const [periodo, setPeriodo] = useState<string>("mensal");

  const { data: vendasMensais, isLoading } = useQuery({
    queryKey: ['relatorioVendas', ano],
    queryFn: () => relatorioService.getSalesReport(ano),
  });

  const displayData = useMemo<DisplayData[]>(() => {
    if (!vendasMensais) return [];

    if (periodo === "mensal") {
      return vendasMensais.map(item => ({
        ...item,
        periodo: item.mes,
      }));
    } else {
      const trimestres: { [key: string]: DisplayData } = {
        "1º Trimestre": { periodo: "1º Trimestre", quantidade_os: 0, total_vendas: 0, ticket_medio: 0 },
        "2º Trimestre": { periodo: "2º Trimestre", quantidade_os: 0, total_vendas: 0, ticket_medio: 0 },
        "3º Trimestre": { periodo: "3º Trimestre", quantidade_os: 0, total_vendas: 0, ticket_medio: 0 },
        "4º Trimestre": { periodo: "4º Trimestre", quantidade_os: 0, total_vendas: 0, ticket_medio: 0 },
      };

      vendasMensais.forEach(item => {
        const mesIndex = new Date(Date.parse(item.mes +" 1, 2012")).getMonth();
        const trimestre = Math.floor(mesIndex / 3) + 1;
        const key = `${trimestre}º Trimestre`;
        
        trimestres[key].quantidade_os += item.quantidade_os;
        trimestres[key].total_vendas += item.total_vendas;
      });

      return Object.values(trimestres).map(trimestre => {
        trimestre.ticket_medio = trimestre.quantidade_os > 0 ? trimestre.total_vendas / trimestre.quantidade_os : 0;
        return trimestre;
      }).filter(t => t.quantidade_os > 0);
    }
  }, [vendasMensais, periodo]);

  const anosDisponiveis = useMemo(() => {
    const anoAtual = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => anoAtual - i);
  }, []);

  return (
    <div className="flex flex-col gap-4 h-full">
      <PageHeader
        title="Relatório de Vendas"
        description="Visualize o desempenho de vendas por período."
        icon={TrendingUp}
      />

      <Card className="card-glass">
        <CardHeader>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="ano">Ano</Label>
            <Select value={String(ano)} onValueChange={(val) => setAno(Number(val))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {anosDisponiveis.map(a => <SelectItem key={a} value={String(a)}>{a}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="periodo">Agrupar por</Label>
            <Select value={periodo} onValueChange={setPeriodo}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mensal">Mês</SelectItem>
                <SelectItem value="trimestral">Trimestre</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
            <p>Carregando dados do relatório...</p>
        </div>
      ) : displayData && displayData.length > 0 ? (
        <Card className="card-glass flex-grow">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Resultados</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-semibold">Período</TableHead>
                  <TableHead className="font-semibold text-right">Quantidade de OS</TableHead>
                  <TableHead className="font-semibold text-right">Total de Vendas</TableHead>
                  <TableHead className="font-semibold text-right">Ticket Médio</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayData.map((item) => (
                  <TableRow key={item.periodo}>
                    <TableCell className="font-medium capitalize">{item.periodo}</TableCell>
                    <TableCell className="text-right">{item.quantidade_os}</TableCell>
                    <TableCell className="text-right">{formatCurrency(item.total_vendas)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(item.ticket_medio)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
         <Card className="card-glass flex-grow flex items-center justify-center h-64">
            <p className="text-muted-foreground">Nenhum dado de venda encontrado para o ano de {ano}.</p>
        </Card>
      )}
    </div>
  );
}
