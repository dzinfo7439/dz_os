
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tag, Plus, Search, Edit, Trash2, Save } from "lucide-react";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/useDebounce";
import { useConfirmationDialogStore } from "@/stores/useConfirmationDialogStore";
import { PageHeader } from "@/components/PageHeader";
import { useMarcas, useSaveMarca, useRemoveMarca } from "@/hooks/useMarca";
import { Marca } from "@/services/marcaService";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DataTable, ColumnDef } from "@/components/ui/DataTable";

const PAGE_SIZE = 4;

export default function Marcas() {
  const showConfirmation = useConfirmationDialogStore((state) => state.show);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentMarca, setCurrentMarca] = useState<Partial<Marca>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const { data: marcas = [], isLoading, isError, refetch } = useMarcas({ searchTerm: debouncedSearchTerm });
  const { mutate: saveMarca, isPending: isSaving } = useSaveMarca();
  const { mutate: removeMarca } = useRemoveMarca();

  const paginatedMarcas = useMemo(() => {
    const startIndex = (page - 1) * PAGE_SIZE;
    return marcas.slice(startIndex, startIndex + PAGE_SIZE);
  }, [marcas, page]);

  const totalPages = Math.ceil(marcas.length / PAGE_SIZE);

  const isFormValid = useMemo(() => !!currentMarca.marca && currentMarca.marca.trim() !== '', [currentMarca.marca]);

  const handleSave = () => {
    if (!isFormValid) {
      toast.warning("O nome da marca é obrigatório.");
      return;
    }
    saveMarca(currentMarca, { onSuccess: () => setIsDialogOpen(false) });
  };

  const handleOpenDialog = (marca?: Marca) => {
    setCurrentMarca(marca || { marca: "" });
    setIsDialogOpen(true);
  };

  const handleRemove = (marca: Marca) => {
    showConfirmation({
      title: `Excluir: ${marca.marca}?`,
      description: "Esta ação não pode ser desfeita. A marca será permanentemente removida.",
      confirmText: "Sim, excluir",
      variant: "destructive",
      onConfirm: () => removeMarca(marca.id),
    });
  };

  const columns = useMemo((): ColumnDef<Marca>[] => [
    {
      accessorKey: 'marca',
      header: 'Nome da Marca',
      cell: (row) => <span className="font-medium text-foreground">{row.marca}</span>,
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
  ], [handleOpenDialog, handleRemove]);

  return (
    <div className="flex flex-col h-full gap-4">
        <PageHeader title="Marcas" description="Gerencie as marcas de equipamentos" icon={Tag}>
            <Button onClick={() => handleOpenDialog()} variant="cyber" className="group">
                <Plus className="h-4 w-4 mr-2 transition-transform group-hover:rotate-90" />
                Nova Marca
            </Button>
        </PageHeader>

        <div className="flex flex-col md:flex-row gap-4">
            <Card className="w-full md:w-3/5 card-glass">
                <CardContent className="p-4 flex items-center h-full">
                    <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input placeholder="Buscar marcas..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                    </div>
                </CardContent>
            </Card>
            <Card className="w-full md:w-2/5 card-glass">
                <CardContent className="p-4 relative flex items-center h-full">
                    <Tag className="h-4 w-4 text-primary/70 absolute top-4 right-4" />
                    <div>
                        <div className="text-2xl font-bold text-primary">{marcas.length}</div>
                        <div className="text-xs text-muted-foreground">Total de Marcas</div>
                    </div>
                </CardContent>
            </Card>
        </div>

        {isError ? (
            <ErrorState title="Erro ao Carregar Marcas" description="Houve um problema ao buscar os dados. Tente novamente." onRetry={refetch} />
        ) : (
            <DataTable
                columns={columns}
                data={paginatedMarcas}
                isLoading={isLoading}
                pagination={{
                    currentPage: page,
                    totalPages,
                    onPageChange: setPage,
                }}
                emptyState={
                    <EmptyState 
                        icon={Tag} 
                        title={searchTerm ? "Nenhuma Marca Encontrada" : "Nenhuma Marca Cadastrada"} 
                        description={searchTerm ? `Não foram encontradas marcas para \'${searchTerm}\'.` : "Clique em \"Nova Marca\" para começar."}
                    />
                }
            />
        )}

        {/* Dialog for Add/Edit */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="dialog-glass max-w-lg flex flex-col p-0">
                <DialogHeader className="p-4 flex items-center gap-3 bg-muted/50 rounded-t-lg border-b border-border/50">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg"><Tag className="w-5 h-5 text-white" /></div>
                    <div>
                        <DialogTitle className="text-xl font-bold text-gradient-brand">{currentMarca.id ? "Editar Marca" : "Adicionar Nova Marca"}</DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground -mt-1">{currentMarca.id ? "Altere o nome da marca." : "Preencha para adicionar uma nova marca."}</DialogDescription>
                    </div>
                </DialogHeader>
                <div className="flex-grow space-y-4 px-6 pt-4 pb-6 max-h-[70vh] overflow-y-auto">
                    <div className="space-y-2">
                        <Label htmlFor="marca">Nome da Marca <span className="text-red-500">*</span></Label>
                        <Input id="marca" placeholder="Ex: Dell, HP, Lenovo..." value={currentMarca.marca || ""} onChange={(e) => setCurrentMarca({ ...currentMarca, marca: e.target.value })} />
                    </div>
                </div>
                <DialogFooter className="p-4 border-t border-border/50 bg-muted/50 flex justify-end gap-x-4">
                    <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                    <Button onClick={handleSave} disabled={!isFormValid || isSaving} className="btn-gradient">
                        <Save className="h-4 w-4 mr-2" />
                        {currentMarca.id ? "Salvar Alterações" : "Salvar"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}
