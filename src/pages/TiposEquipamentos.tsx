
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
import { Laptop2, Plus, Search, Edit, Trash2, Save } from "lucide-react";
import { toast } from "sonner";
import { useConfirmationDialogStore } from "@/stores/useConfirmationDialogStore";
import { PageHeader } from "@/components/PageHeader";
import { useDebounce } from "@/hooks/useDebounce";
import { useTiposEquipamentos, useSaveTipoEquipamento, useRemoveTipoEquipamento } from "@/hooks/useTipoEquipamento";
import { TipoEquipamento } from "@/services/tipoEquipamentoService";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DataTable, ColumnDef } from "@/components/ui/DataTable";

const PAGE_SIZE = 4;

export default function TiposEquipamentos() {
  const showConfirmation = useConfirmationDialogStore((state) => state.show);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentTipo, setCurrentTipo] = useState<Partial<TipoEquipamento>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const { data: tipos = [], isLoading, isError, refetch } = useTiposEquipamentos({ searchTerm: debouncedSearchTerm });
  const { mutate: saveTipo, isPending: isSaving } = useSaveTipoEquipamento();
  const { mutate: removeTipo } = useRemoveTipoEquipamento();

  const paginatedTipos = useMemo(() => {
    const startIndex = (page - 1) * PAGE_SIZE;
    return tipos.slice(startIndex, startIndex + PAGE_SIZE);
  }, [tipos, page]);

  const totalPages = Math.ceil(tipos.length / PAGE_SIZE);

  const isFormValid = useMemo(() => !!currentTipo.tipo && currentTipo.tipo.trim() !== '', [currentTipo.tipo]);

  const handleSave = () => {
    if (!isFormValid) {
      toast.warning("O nome do tipo de equipamento é obrigatório.");
      return;
    }
    saveTipo(currentTipo, { onSuccess: () => setIsDialogOpen(false) });
  };

  const handleOpenDialog = (tipo?: TipoEquipamento) => {
    setCurrentTipo(tipo || { tipo: "" });
    setIsDialogOpen(true);
  };

  const handleRemove = (tipo: TipoEquipamento) => {
    showConfirmation({
      title: `Excluir: ${tipo.tipo}?`,
      description: "Esta ação não pode ser desfeita. O tipo de equipamento será removido permanentemente.",
      confirmText: "Sim, excluir",
      variant: "destructive",
      onConfirm: () => removeTipo(tipo.id),
    });
  };

  const columns = useMemo((): ColumnDef<TipoEquipamento>[] => [
    {
      accessorKey: 'tipo',
      header: 'Nome do Tipo',
      cell: (row) => <span className="font-medium text-foreground">{row.tipo}</span>,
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
        <PageHeader title="Tipos de Equipamentos" description="Gerencie os tipos de equipamentos que sua oficina atende" icon={Laptop2}>
            <Button onClick={() => handleOpenDialog()} variant="cyber" className="group">
                <Plus className="h-4 w-4 mr-2 transition-transform group-hover:rotate-90" />
                Novo Tipo
            </Button>
        </PageHeader>

        <div className="flex flex-col md:flex-row gap-4">
            <Card className="w-full md:w-3/5 card-glass">
                <CardContent className="p-4 flex items-center h-full">
                    <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                        <Input placeholder="Buscar tipos..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
                    </div>
                </CardContent>
            </Card>
            <Card className="w-full md:w-2/5 card-glass">
                <CardContent className="p-4 relative flex items-center h-full">
                    <Laptop2 className="h-4 w-4 text-primary/70 absolute top-4 right-4" />
                    <div>
                        <div className="text-2xl font-bold text-primary">{tipos.length}</div>
                        <div className="text-xs text-muted-foreground">Tipos Cadastrados</div>
                    </div>
                </CardContent>
            </Card>
        </div>

        {isError ? (
            <ErrorState title="Erro ao Carregar Tipos" description="Houve um problema ao buscar os dados. Tente novamente." onRetry={refetch} />
        ) : (
            <DataTable
                columns={columns}
                data={paginatedTipos}
                isLoading={isLoading}
                pagination={{
                    currentPage: page,
                    totalPages,
                    onPageChange: setPage,
                }}
                emptyState={
                    <EmptyState 
                        icon={Laptop2} 
                        title={searchTerm ? "Nenhum Tipo Encontrado" : "Nenhum Tipo Cadastrado"} 
                        description={searchTerm ? `Não foram encontrados tipos para \'${searchTerm}\'.` : "Clique em \"Novo Tipo\" para começar."}
                    />
                }
            />
        )}

        {/* Dialog for Add/Edit */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="dialog-glass max-w-lg flex flex-col p-0">
                <DialogHeader className="p-4 flex items-center gap-3 bg-muted/50 rounded-t-lg border-b border-border/50">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg"><Laptop2 className="w-5 h-5 text-white" /></div>
                    <div>
                        <DialogTitle className="text-xl font-bold text-gradient-brand">{currentTipo.id ? "Editar Tipo" : "Novo Tipo"}</DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground -mt-1">{currentTipo.id ? "Altere o nome do tipo." : "Preencha para adicionar um novo tipo."}</DialogDescription>
                    </div>
                </DialogHeader>
                <div className="flex-grow space-y-4 px-6 pt-4 pb-6 max-h-[70vh] overflow-y-auto">
                    <div className="space-y-2">
                        <Label htmlFor="tipo">Nome do Tipo <span className="text-red-500">*</span></Label>
                        <Input id="tipo" placeholder="Ex: Notebook, Desktop, Impressora..." value={currentTipo.tipo || ""} onChange={(e) => setCurrentTipo({ ...currentTipo, tipo: e.target.value })} />
                    </div>
                </div>
                <DialogFooter className="p-4 border-t border-border/50 bg-muted/50 flex justify-end gap-x-4">
                    <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                    <Button onClick={handleSave} disabled={!isFormValid || isSaving} className="btn-gradient">
                        <Save className="h-4 w-4 mr-2" />
                        {currentTipo.id ? "Salvar Alterações" : "Salvar"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}
