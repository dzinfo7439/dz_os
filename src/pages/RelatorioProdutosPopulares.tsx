import { useMemo, useState } from "react";
import { ColumnDef, DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { TrendingUp } from "lucide-react";
import { ProdutoPopularData } from "@/services/relatorioService";
import { EmptyState } from "@/components/ui/EmptyState";

// --- DADOS FICTÍCIOS PARA VISUALIZAÇÃO ---
const mockProdutos: ProdutoPopularData[] = [
  { produto_nome: 'SSD Kingston 480GB', quantidade_total: 50, receita_total: 12500.00 },
  { produto_nome: 'Memória RAM DDR4 8GB', quantidade_total: 75, receita_total: 11250.00 },
  { produto_nome: 'Cabo de Rede 5m', quantidade_total: 120, receita_total: 4800.00 },
  { produto_nome: 'Mouse sem Fio Logitech', quantidade_total: 60, receita_total: 4500.00 },
  { produto_nome: 'Teclado Mecânico Redragon', quantidade_total: 30, receita_total: 4200.00 },
  { produto_nome: 'Monitor 24" LG Full HD', quantidade_total: 15, receita_total: 10500.00 },
  { produto_nome: 'Pasta Térmica Arctic Silver', quantidade_total: 90, receita_total: 2250.00 },
];
// --- FIM DOS DADOS FICTÍCIOS ---

const ITEMS_PER_PAGE = 5;

export default function RelatorioProdutosPopulares() {
  const [currentPage, setCurrentPage] = useState(1);

  // Simulação de carregamento e dados
  const isLoading = false; 
  const data = mockProdutos;

  const totalPages = Math.ceil(data.length / ITEMS_PER_PAGE);
  const paginatedData = useMemo(() => {
    return data.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  }, [data, currentPage]);

  const columns: ColumnDef<ProdutoPopularData>[] = [
    {
      accessorKey: 'produto_nome',
      header: 'Produto',
      cell: (row) => <span className="font-medium">{row.produto_nome}</span>,
    },
    {
      accessorKey: 'quantidade_total',
      header: 'Quantidade Vendida',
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
        title="Relatório de Produtos Populares"
        description="Quais produtos têm maior saída"
        icon={TrendingUp}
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
        emptyState={<EmptyState title="Sem Dados" description="Nenhum produto encontrado nos registros."/>}
      />
    </div>
  );
}
