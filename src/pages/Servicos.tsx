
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
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wrench, Plus, Search, Edit, Trash2, Save, DollarSign } from "lucide-react";
import { CurrencyInput } from "@/components/ui/currency-input";
import { PageHeader } from "@/components/PageHeader";
import { useConfirmationDialogStore } from "@/stores/useConfirmationDialogStore";
import { useDebounce } from "@/hooks/useDebounce";
import { useServicos, useSaveServico, useRemoveServico } from "@/hooks/useServico";
import { Servico } from "@/services/servicoService";
import { toast } from "sonner";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DataTable, ColumnDef } from "@/components/ui/DataTable";
import { formatCurrency } from "@/lib/utils";

const PAGE_SIZE = 4;

export default function Servicos() {
  const showConfirmationDialog = useConfirmationDialogStore((state) => state.show);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentServico, setCurrentServico] = useState<Partial<Servico>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const { data: servicos = [], isLoading, isError, refetch } = useServicos({ searchTerm: debouncedSearchTerm });
  const { mutate: saveServico, isPending: isSaving } = useSaveServico();
  const { mutate: removeServico } = useRemoveServico();

  const paginatedServicos = useMemo(() => {
    const startIndex = (page - 1) * PAGE_SIZE;
    return servicos.slice(startIndex, startIndex + PAGE_SIZE);
  }, [servicos, page]);

  const totalPages = Math.ceil(servicos.length / PAGE_SIZE);

  const isFormValid = useMemo(() => {
    return currentServico.servico && currentServico.servico.trim() !== '' && currentServico.valor !== undefined && currentServico.valor > 0;
  }, [currentServico]);

  const handleSave = () => {
    if (!isFormValid) {
      toast.warning("Campos obrigatórios não preenchidos.");
      return;
    }
    saveServico(currentServico, { onSuccess: () => setIsDialogOpen(false) });
  };

  const handleOpenDialog = (servico?: Servico) => {
    setCurrentServico(servico || { servico: "", valor: 0 });
    setIsDialogOpen(true);
  };

  const handleRemove = (servico: Servico) => {
    showConfirmationDialog({
      title: `Excluir: ${servico.servico}?`,
      description: "Esta ação não pode ser desfeita. O serviço será permanentemente removido.",
      confirmText: "Sim, excluir",
      variant: "destructive",
      onConfirm: () => removeServico(servico.id),
    });
  };

  const columns = useMemo((): ColumnDef<Servico>[] => [
    {
        accessorKey: 'servico',
        header: 'Serviço',
        cell: (row) => <span className="font-medium truncate">{row.servico}</span>,
    },
    {
        accessorKey: 'valor',
        header: 'Valor',
        headerClassName: 'text-right w-48',
        cellClassName: 'text-primary font-semibold text-right w-48',
        cell: (row) => formatCurrency(row.valor || 0),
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
        <PageHeader title="Serviços" description="Gerencie os serviços prestados pela sua oficina" icon={Wrench}>
            <Button onClick={() => handleOpenDialog()} variant="cyber">
                <Plus className="h-4 w-4 mr-2 transition-transform group-hover:rotate-90" />
                Novo Serviço
            </Button>
        </PageHeader>

        <div className="flex flex-col md:flex-row gap-4">
            <Card className="w-full md:w-3/5 card-glass">
                <CardContent className="p-4 flex items-center h-full">
                    <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input placeholder="Buscar por nome do serviço..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 w-full" />
                    </div>
                </CardContent>
            </Card>
            <Card className="w-full md:w-2/5 card-glass">
                <CardContent className="p-4 relative flex items-center h-full">
                    <Wrench className="h-4 w-4 text-primary/70 absolute top-4 right-4" />
                    <div>
                        <div className="text-2xl font-bold text-primary">{servicos?.length || 0}</div>
                        <div className="text-xs text-muted-foreground">Serviços Encontrados</div>
                    </div>
                </CardContent>
            </Card>
        </div>
        
        {isError ? (
            <ErrorState title="Erro ao Carregar Serviços" description="Houve um problema ao buscar os dados. Tente novamente." onRetry={refetch} />
        ) : (
          <DataTable
            columns={columns}
            data={paginatedServicos}
            isLoading={isLoading}
            pagination={{
              currentPage: page,
              totalPages,
              onPageChange: setPage,
            }}
            emptyState={
              <EmptyState
                icon={Wrench}
                title={searchTerm ? "Nenhum Serviço Encontrado" : "Nenhum Serviço Cadastrado"}
                description={searchTerm ? `Não foram encontrados serviços para \"${searchTerm}\".` : "Clique em \"Novo Serviço\" para começar."}
              />
            }
          />
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="dialog-glass max-w-lg flex flex-col p-0">
                <DialogHeader className="p-4 flex items-center gap-3 bg-muted/50 rounded-t-lg border-b border-border/50">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg"><Wrench className="w-5 h-5 text-white" /></div>
                    <div>
                        <DialogTitle className="text-xl font-bold text-gradient-brand">{currentServico.id ? "Editar Serviço" : "Adicionar Novo Serviço"}</DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground -mt-1">{currentServico.id ? "Altere os detalhes do serviço." : "Preencha para adicionar um novo serviço."}</DialogDescription>
                    </div>
                </DialogHeader>

                <div className="flex-grow space-y-4 px-6 pt-4 pb-6 max-h-[70vh] overflow-y-auto">
                    <div className="space-y-2">
                        <Label>Nome do Serviço <span className="text-red-500">*</span></Label>
                        <Input placeholder="Ex: Formatação, Limpeza, Troca de Tela..." value={currentServico.servico || ""} onChange={(e) => setCurrentServico({ ...currentServico, servico: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                        <Label>Valor do Serviço <span className="text-red-500">*</span></Label>
                        <CurrencyInput value={currentServico.valor} onValueChange={(value) => setCurrentServico(p => ({ ...p, valor: value }))} />
                    </div>
                </div>

                <DialogFooter className="p-4 border-t border-border/50 bg-muted/50 flex justify-end gap-x-4">
                    <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                    <Button onClick={handleSave} disabled={!isFormValid || isSaving} className="btn-gradient">
                        <Save className="h-4 w-4 mr-2" />
                        {currentServico.id ? "Salvar Alterações" : "Salvar"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  );
}
