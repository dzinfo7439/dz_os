import { useMemo, useState } from "react";
import { ColumnDef, DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { BarChartHorizontal } from "lucide-react";
import { ServicoPopularData } from "@/services/relatorioService";
import { EmptyState } from "@/components/ui/EmptyState";

// --- DADOS FICTÍCIOS PARA VISUALIZAÇÃO ---
const mockServicos: ServicoPopularData[] = [
  { servico_nome: 'Formatação de Notebook', quantidade_total: 45, receita_total: 6750.00 },
  { servico_nome: 'Limpeza de Sistema', quantidade_total: 62, receita_total: 4960.00 },
  { servico_nome: 'Troca de Tela de Celular', quantidade_total: 25, receita_total: 4375.00 },
  { servico_nome: 'Instalação de SSD', quantidade_total: 30, receita_total: 3600.00 },
  { servico_nome: 'Recuperação de Dados', quantidade_total: 15, receita_total: 3000.00 },
  { servico_nome: 'Configuração de Rede Wi-Fi', quantidade_total: 55, receita_total: 2750.00 },
  { servico_nome: 'Remoção de Vírus', quantidade_total: 40, receita_total: 2400.00 },
  { servico_nome: 'Manutenção Preventiva', quantidade_total: 35, receita_total: 2100.00 },
];
// --- FIM DOS DADOS FICTÍCIOS ---

const ITEMS_PER_PAGE = 5;

export default function RelatorioServicosPopulares() {
  const [currentPage, setCurrentPage] = useState(1);

  // Simulação de carregamento e dados
  const isLoading = false; 
  const data = mockServicos;

  const totalPages = Math.ceil(data.length / ITEMS_PER_PAGE);
  const paginatedData = useMemo(() => {
    return data.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  }, [data, currentPage]);

  const columns: ColumnDef<ServicoPopularData>[] = [
    {
      accessorKey: 'servico_nome',
      header: 'Serviço',
      cell: (row) => <span className="font-medium">{row.servico_nome}</span>,
    },
    {
      accessorKey: 'quantidade_total',
      header: 'Quantidade Realizada',
      headerClassName: 'text-right',
      cellClassName: 'text-right tabular-nums',
      cell: (row) => row.quantidade_total,
    },
    {
      accessorKey: 'receita_total',
      header: 'Receita Total',
      headerClassName: 'text-right',
      cellClassName: 'text-right tabular-nums font-semibold',
      cell: (row) => row.receita_total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
    },
  ];

  return (
    <div className="flex flex-col h-full gap-4">
      <PageHeader
        title="Relatório de Serviços Populares"
        description="Análise dos serviços mais realizados e sua receita total."
        icon={BarChartHorizontal}
      />

      <DataTable
        columns={columns}
        data={paginatedData}
        isLoading={isLoading}
        pagination={{
          currentPage: currentPage,
          totalPages: totalPages,
          onPageChange: setCurrentPage,
        }}
        emptyState={<EmptyState title="Sem Dados" description="Nenhum serviço encontrado nos registros."/>}
      />
    </div>
  );
}
