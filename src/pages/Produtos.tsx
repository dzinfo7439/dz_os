
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Package, Plus, Search, Edit, Trash2, Save, DollarSign } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CurrencyInput } from "@/components/ui/currency-input";
import { PageHeader } from "@/components/PageHeader";
import { formatCurrency } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { useConfirmationDialogStore } from "@/stores/useConfirmationDialogStore";
import { useProdutos, useSaveProduto, useRemoveProduto } from "@/hooks/useProduto";
import { useMarcas } from "@/hooks/useMarca";
import { Produto } from "@/services/produtoService";
import { toast } from "sonner";
import { ProductPageSkeleton } from "@/components/skeletons/ProductPageSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DataTable, ColumnDef } from "@/components/ui/DataTable";

const PAGE_SIZE = 4;

export default function Produtos() {
  const showConfirmationDialog = useConfirmationDialogStore((state) => state.show);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentProduto, setCurrentProduto] = useState<Partial<Produto>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const { data: produtos = [], isLoading: isLoadingProdutos, isError, refetch } = useProdutos({ searchTerm: debouncedSearchTerm });
  const { data: marcas = [], isLoading: isLoadingMarcas } = useMarcas();
  const { mutate: saveProduto, isPending: isSaving } = useSaveProduto();
  const { mutate: removeProduto } = useRemoveProduto();

  const isFormValid = useMemo(() => {
    return (
      currentProduto.produto &&
      currentProduto.produto.trim() !== '' &&
      currentProduto.marca_id &&
      currentProduto.valor !== undefined &&
      currentProduto.valor > 0 &&
      (currentProduto.novo || currentProduto.usado)
    );
  }, [currentProduto]);

  const handleSave = () => {
    if (!isFormValid) {
      toast.warning("Campos obrigatórios não preenchidos.");
      return;
    }
    saveProduto(currentProduto, { onSuccess: () => setIsDialogOpen(false) });
  };

  const handleOpenDialog = (produto?: Produto) => {
    setCurrentProduto(produto || { produto: "", valor: 0, novo: true, usado: false, marca_id: null });
    setIsDialogOpen(true);
  };

  const handleRemove = (produto: Produto) => {
    showConfirmationDialog({
      title: `Excluir: ${produto.produto}?`,
      description: "Esta ação não pode ser desfeita. O produto será permanentemente removido.",
      confirmText: "Sim, excluir",
      variant: "destructive",
      onConfirm: () => removeProduto(produto.id),
    });
  };

  const valorTotalEstoque = useMemo(() => produtos.reduce((acc, p) => acc + (p.valor || 0), 0), [produtos]);

  const paginatedProdutos = useMemo(() => {
    const startIndex = (page - 1) * PAGE_SIZE;
    return produtos.slice(startIndex, startIndex + PAGE_SIZE);
  }, [produtos, page]);

  const totalPages = Math.ceil(produtos.length / PAGE_SIZE);

  const isLoading = isLoadingProdutos || isLoadingMarcas;

  const columns = useMemo((): ColumnDef<Produto>[] => [
    {
      accessorKey: 'produto',
      header: 'Produto',
      cell: (row) => <span className="font-medium truncate" title={row.produto}>{row.produto}</span>
    },
    {
      accessorKey: 'marca_id',
      header: 'Marca',
      cell: (row) => <span className="text-muted-foreground">{marcas.find(m => m.id === row.marca_id)?.marca || 'N/A'}</span>
    },
    {
      accessorKey: 'valor',
      header: 'Valor',
      headerClassName: 'text-right',
      cellClassName: 'text-primary font-semibold text-right',
      cell: (row) => formatCurrency(row.valor || 0)
    },
    {
      accessorKey: 'condicao',
      header: 'Condição',
      headerClassName: 'text-center',
      cellClassName: 'text-center',
      cell: (row) => <Badge variant={row.novo ? 'default' : 'secondary'}>{row.novo ? "Novo" : "Usado"}</Badge>
    },
    {
      accessorKey: 'actions',
      header: 'Ações',
      headerClassName: 'text-center w-32',
      cellClassName: 'text-center',
      cell: (row) => (
          <div className="flex gap-2 justify-center">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleOpenDialog(row)}><Edit className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleRemove(row)}><Trash2 className="h-4 w-4" /></Button>
          </div>
      ),
    },
  ], [marcas, handleOpenDialog, handleRemove]);

  if (isLoading) return <ProductPageSkeleton />;

  return (
    <div className="flex flex-col h-full gap-4">
        <PageHeader title="Produtos" description="Gerencie o catálogo de produtos" icon={Package}>
            <Button onClick={() => handleOpenDialog()} variant="cyber">
                <Plus className="h-4 w-4 mr-2 transition-transform group-hover:rotate-90" />
                Novo Produto
            </Button>
        </PageHeader>

        <div className="flex flex-col md:flex-row gap-4">
            <Card className="w-full md:w-2/5 card-glass">
              <CardContent className="p-4 flex items-center h-full">
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        placeholder="Buscar por nome ou marca..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-full"
                    />
                </div>
              </CardContent>
            </Card>
            <Card className="w-full md:w-[30%] card-glass">
                <CardContent className="p-4 relative flex items-center h-full">
                    <Package className="h-4 w-4 text-primary/70 absolute top-4 right-4" />
                    <div>
                        <div className="text-2xl font-bold text-primary">{produtos?.length || 0}</div>
                        <div className="text-xs text-muted-foreground">Produtos Encontrados</div>
                    </div>
                </CardContent>
            </Card>
            <Card className="w-full md:w-[30%] card-glass">
                <CardContent className="p-4 relative flex items-center h-full">
                    <DollarSign className="h-4 w-4 text-green-400/70 absolute top-4 right-4" />
                    <div>
                        <div className="text-2xl font-bold text-green-400">{valorTotalEstoque.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
                        <div className="text-xs text-muted-foreground">Valor Total em Estoque</div>
                    </div>
                </CardContent>
            </Card>
        </div>
        
        {isError ? (
            <ErrorState title="Erro ao Carregar Produtos" description="Houve um problema ao buscar os dados. Tente novamente." onRetry={refetch} />
        ) : (
            <DataTable 
                columns={columns}
                data={paginatedProdutos}
                isLoading={isLoadingProdutos}
                pagination={{
                    currentPage: page,
                    totalPages,
                    onPageChange: setPage,
                }}
                emptyState={
                    <EmptyState 
                        icon={Package} 
                        title={searchTerm ? "Nenhum Produto Encontrado" : "Nenhum Produto Cadastrado"} 
                        description={searchTerm ? `Não foram encontrados produtos para \"${searchTerm}\".` : "Clique em \"Novo Produto\" para começar."}
                    />
                }
            />
        )}

        {/* Dialog for Add/Edit */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="dialog-glass max-w-lg flex flex-col p-0">
                <DialogHeader className="p-4 flex items-center gap-3 bg-muted/50 rounded-t-lg border-b border-border/50">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg"><Package className="w-5 h-5 text-white" /></div>
                    <div>
                        <DialogTitle className="text-xl font-bold text-gradient-brand">{currentProduto.id ? "Editar Produto" : "Adicionar Novo Produto"}</DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground -mt-1">{currentProduto.id ? "Altere os detalhes do produto." : "Preencha para adicionar um novo produto."}</DialogDescription>
                    </div>
                </DialogHeader>

                <div className="flex-grow space-y-4 px-6 pt-4 pb-6 max-h-[70vh] overflow-y-auto">
                    <div className="space-y-2">
                        <Label>Nome do Produto <span className="text-red-500">*</span></Label>
                        <Input placeholder="Ex: Placa-mãe B450M" value={currentProduto.produto || ""} onChange={(e) => setCurrentProduto({ ...currentProduto, produto: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                        <Label>Marca <span className="text-red-500">*</span></Label>
                        <Select value={currentProduto.marca_id ?? ''} onValueChange={(value) => setCurrentProduto({ ...currentProduto, marca_id: value })}>
                            <SelectTrigger><SelectValue placeholder="Selecione uma marca..." /></SelectTrigger>
                            <SelectContent>{marcas.map(marca => (<SelectItem key={marca.id} value={marca.id}>{marca.marca}</SelectItem>))}</SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>Valor do Produto <span className="text-red-500">*</span></Label>
                        <CurrencyInput value={currentProduto.valor} onValueChange={(value) => setCurrentProduto(p => ({ ...p, valor: value }))} />
                    </div>
                    <div className="space-y-4">
                        <Label>Condição do Produto <span className="text-red-500">*</span></Label>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center space-x-2"><Checkbox id="cond-novo" checked={currentProduto.novo || false} onCheckedChange={(checked) => setCurrentProduto({ ...currentProduto, novo: !!checked, usado: checked ? false : currentProduto.usado })} /><Label htmlFor="cond-novo">Produto Novo</Label></div>
                            <div className="flex items-center space-x-2"><Checkbox id="cond-usado" checked={currentProduto.usado || false} onCheckedChange={(checked) => setCurrentProduto({ ...currentProduto, usado: !!checked, novo: checked ? false : currentProduto.novo })} /><Label htmlFor="cond-usado">Produto Usado</Label></div>
                        </div>
                    </div>
                </div>

                <DialogFooter className="p-4 border-t border-border/50 bg-muted/50 flex justify-end gap-x-4">
                    <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                    <Button onClick={handleSave} disabled={!isFormValid || isSaving} className="btn-gradient">
                        <Save className="h-4 w-4 mr-2" />
                        {currentProduto.id ? "Salvar Alterações" : "Salvar"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}
