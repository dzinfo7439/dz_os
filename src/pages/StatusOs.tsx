
import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { List, Pencil, PlusCircle, Trash2 } from "lucide-react";

// Services & Types
import { statusOsService, StatusOs as StatusOsType, StatusOsInsert, StatusOsUpdate } from "@/services/statusOsService";

// Components
import { DataTable, ColumnDef } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { useConfirmationDialogStore } from "@/stores/useConfirmationDialogStore";

// Libs & Utils
import { cn, getStatusBadgeClasses } from "@/lib/utils";

// Form data shape
interface StatusFormValues {
  id?: string;
  status: string;
  cor: string;
}

// Define the color palette locally
const statusColorPalette = [
  { name: "Red", color: "#ef4444" },
  { name: "Orange", color: "#f97316" },
  { name: "Amber", color: "#f59e0b" },
  { name: "Yellow", color: "#eab308" },
  { name: "Lime", color: "#84cc16" },
  { name: "Green", color: "#22c55e" },
  { name: "Emerald", color: "#10b981" },
  { name: "Teal", color: "#14b8a6" },
  { name: "Cyan", color: "#06b6d4" },
  { name: "Sky", color: "#0ea5e9" },
  { name: "Blue", color: "#3b82f6" },
  { name: "Indigo", color: "#6366f1" },
  { name: "Violet", color: "#8b5cf6" },
  { name: "Purple", color: "#a855f7" },
  { name: "Fuchsia", color: "#d946ef" },
  { name: "Pink", color: "#ec4899" },
  { name: "Rose", color: "#f43f5e" },
  { name: "Slate", color: "#64748b" },
];

// Color picker component
const ColorSelector = ({ value, onChange }: { value: string, onChange: (value: string) => void }) => (
  <div className="flex flex-wrap gap-3 items-center">
    {statusColorPalette.map((item) => (
      <button
        key={item.name}
        type="button"
        onClick={() => onChange(item.name.toLowerCase())}
        className={cn(
          "h-8 w-8 rounded-full border-2 transition-transform duration-200 ease-in-out",
          value === item.name.toLowerCase() ? "border-primary scale-110" : "border-transparent",
          "hover:scale-110"
        )}
        style={{ backgroundColor: item.color }}
        aria-label={`Selecionar cor ${item.name}`}
      />
    ))}
  </div>
);

export default function StatusOs() {
  const queryClient = useQueryClient();
  const showConfirmationDialog = useConfirmationDialogStore((state) => state.show);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStatus, setEditingStatus] = useState<StatusOsType | null>(null);

  const form = useForm<StatusFormValues>({
    defaultValues: { id: undefined, status: "", cor: "" },
  });

  // Data fetching with React Query
  const { data: statusList = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['statusOs'],
    queryFn: statusOsService.getAll,
  });

  // Mutation for creating/updating
  const mutation = useMutation({
    mutationFn: (formData: StatusFormValues) => {
      const { id, ...data } = formData;
      const payload: StatusOsInsert | StatusOsUpdate = { status: data.status, cor: data.cor };
      return id ? statusOsService.update(id, payload) : statusOsService.create(payload as StatusOsInsert);
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['statusOs'] });
      queryClient.invalidateQueries({ queryKey: ['ordensServico'] }); // Invalidate OS query to update colors
      toast.success(variables.id ? "Status atualizado com sucesso!" : "Status criado com sucesso!");
      setIsDialogOpen(false);
    },
    onError: (error, variables) => {
      toast.error(variables.id ? "Erro ao atualizar status" : "Erro ao criar status", { description: error.message });
    },
  });

  // Mutation for deleting
  const deleteMutation = useMutation({
    mutationFn: statusOsService.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['statusOs'] });
      queryClient.invalidateQueries({ queryKey: ['ordensServico'] });
      toast.success("Status removido com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao remover status", { description: error.message });
    },
  });

  const onSubmit = (data: StatusFormValues) => {
    if (data.status.length < 3) {
      form.setError("status", { type: "manual", message: "O nome deve ter pelo menos 3 caracteres." });
      return;
    }
    if (!data.cor) {
      form.setError("cor", { type: "manual", message: "Selecione uma cor." });
      return;
    }
    mutation.mutate(data);
  };

  const handleOpenDialog = useCallback((status: StatusOsType | null = null) => {
    setEditingStatus(status);
    if (status) {
      form.reset(status);
    } else {
      form.reset({ id: undefined, status: "", cor: "" });
    }
    setIsDialogOpen(true);
  }, [form]);

  const handleOpenDeleteDialog = useCallback((id: string) => {
    showConfirmationDialog({
        title: "Excluir Status?",
        description: "Esta ação não pode ser desfeita. Deseja continuar?",
        confirmText: "Sim, Excluir",
        variant: "destructive",
        onConfirm: () => deleteMutation.mutate(id),
    });
  }, [deleteMutation, showConfirmationDialog]);

  const columns = useMemo<ColumnDef<StatusOsType>[]>(() => [
    {
      accessorKey: "status",
      header: "Nome do Status",
      cell: (status) => <span className="font-medium">{status.status}</span>,
    },
    {
      accessorKey: "visualizacao",
      header: "Visualização",
      headerClassName: "text-center",
      cellClassName: "text-center",
      cell: (status) => (
        <Badge className={cn("font-medium justify-center text-xs", getStatusBadgeClasses(status.cor))}>
          {status.status}
        </Badge>
      ),
    },
    {
      accessorKey: "actions",
      header: "Ações",
      headerClassName: "text-right",
      cellClassName: "text-right",
      cell: (status) => (
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="icon" onClick={() => handleOpenDialog(status)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="destructive" size="icon" onClick={() => handleOpenDeleteDialog(status.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ], [handleOpenDialog, handleOpenDeleteDialog]);
  
  if (isError) return <ErrorState title="Erro ao Carregar Status" description="Houve um problema ao buscar os dados. Tente novamente." onRetry={refetch} />

  return (
    <div className="flex flex-col h-full gap-4">
      <PageHeader
        title="Status da Ordem de Serviço"
        description="Gerencie os status que podem ser aplicados a uma OS."
        icon={List}
      >
        <Button onClick={() => handleOpenDialog()}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Novo Status
        </Button>
      </PageHeader>

      <DataTable
        columns={columns}
        data={statusList}
        isLoading={isLoading}
        emptyState={
          <EmptyState 
            title="Nenhum Status Cadastrado" 
            description="Adicione o primeiro status para começar a organizar suas Ordens de Serviço."
          />
        }
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingStatus ? "Editar Status" : "Novo Status"}</DialogTitle>
            <DialogDescription>
              Preencha os campos para {editingStatus ? "atualizar o" : "adicionar um novo"} status.
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome do Status</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Em Análise, Aguardando Cliente..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="cor"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cor</FormLabel>
                    <FormControl>
                      <ColorSelector value={field.value} onChange={field.onChange} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                <Button type="submit" disabled={mutation.isPending}>
                  {mutation.isPending ? "Salvando..." : "Salvar"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
