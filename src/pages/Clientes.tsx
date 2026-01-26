
import { useState, useMemo, useEffect } from "react";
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
import { Users, Plus, Search, Edit, Trash2, Save, Phone, Mail, Loader2 } from "lucide-react";
import { useConfirmationDialogStore } from "@/stores/useConfirmationDialogStore";
import { useDebounce } from "@/hooks/useDebounce";
import { PageHeader } from "@/components/ui/PageHeader";
import { useClientes, useSaveCliente, useRemoveCliente } from "@/hooks/useCliente";
import { Cliente } from "@/services/clienteService";
import { toast } from "sonner";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { DataTable, ColumnDef } from "@/components/ui/DataTable";
import { MaskedInput } from "@/components/ui/masked-input";
import { Textarea } from "@/components/ui/textarea";
import { useViaCep } from "@/hooks/useViaCep";

export default function Clientes() {
  const showConfirmationDialog = useConfirmationDialogStore((state) => state.show);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentCliente, setCurrentCliente] = useState<Partial<Cliente>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const { data: clientes = [], isLoading, isError, refetch } = useClientes({ searchTerm: debouncedSearchTerm });
  const { mutate: saveCliente, isPending: isSaving } = useSaveCliente();
  const { mutate: removeCliente } = useRemoveCliente();
  
  const { data: cepData, error: cepError, isLoading: isCepLoading, fetchCep } = useViaCep();

  const isFormValid = useMemo(() => {
    return currentCliente.nome && currentCliente.nome.trim() !== '' && currentCliente.telefone && currentCliente.telefone.replace(/[^0-9]/g, '').length >= 10;
  }, [currentCliente]);

  useEffect(() => {
    if (cepData) {
      setCurrentCliente(prev => ({
        ...prev,
        endereco: cepData.logradouro,
        cidade: cepData.localidade,
        uf: cepData.uf
      }));
    }
  }, [cepData]);

  useEffect(() => {
    if (cepError) {
      toast.error(cepError);
    }
  }, [cepError]);

  const handleCepChange = (cep: string) => {
    setCurrentCliente({ ...currentCliente, cep });
    const sanitizedCep = cep.replace(/\D/g, '');
    if (sanitizedCep.length === 8) {
      fetchCep(sanitizedCep);
    }
  };

  const handleSave = () => {
    if (!isFormValid) {
      toast.warning("Nome e telefone são obrigatórios.");
      return;
    }
    saveCliente(currentCliente, { onSuccess: () => setIsDialogOpen(false) });
  };

  const handleOpenDialog = (cliente?: Cliente) => {
    setCurrentCliente(cliente || { 
      nome: "", 
      telefone: "", 
      email: "",
      cpf: "",
      cep: "",
      endereco: "",
      numero: "",
      cidade: "",
      uf: "",
      observacoes: "",
    });
    setIsDialogOpen(true);
  };

  const handleRemove = (cliente: Cliente) => {
    showConfirmationDialog({
      title: `Excluir: ${cliente.nome}?`,
      description: "Esta ação não pode ser desfeita. O cliente será permanentemente removido.",
      confirmText: "Sim, excluir",
      variant: "destructive",
      onConfirm: () => removeCliente(cliente.id),
    });
  };

  const columns = useMemo((): ColumnDef<Cliente>[] => [
    {
      accessorKey: 'nome',
      header: 'Nome',
      cell: ({ row }) => <span className="font-medium text-foreground">{row.original.nome}</span>,
    },
    {
      accessorKey: 'contato',
      header: 'Contato',
      cell: ({ row }) => (
        <div className="flex flex-col text-sm">
          {row.original.telefone && <span className="flex items-center gap-2"><Phone className="h-3 w-3 text-muted-foreground" /> {row.original.telefone}</span>}
          {row.original.email && <span className="flex items-center gap-2 text-muted-foreground truncate"><Mail className="h-3 w-3" /> {row.original.email}</span>}
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Ações',
      headerClassName: 'text-center w-32',
      cellClassName: 'text-center',
      cell: ({ row }) => (
        <div className="flex gap-2 justify-center">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleOpenDialog(row.original)}><Edit className="h-4 w-4" /></Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleRemove(row.original)}><Trash2 className="h-4 w-4" /></Button>
        </div>
      ),
    },
  ], []);

  return (
    <div className="flex flex-col h-full gap-4">
      <PageHeader title="Clientes" description="Gerencie sua base de clientes" icon={Users}>
        <Button onClick={() => handleOpenDialog()} variant="default">
          <Plus className="h-4 w-4 mr-2" />
          Novo Cliente
        </Button>
      </PageHeader>

        <div className="flex flex-col md:flex-row gap-4">
            <Card className="w-full md:w-3/5">
              <CardContent className="p-4 flex items-center h-full">
                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input placeholder="Buscar por nome, e-mail ou telefone..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 w-full" />
                </div>
              </CardContent>
            </Card>
            <Card className="w-full md:w-2/5">
                <CardContent className="p-4 relative flex items-center h-full">
                    <Users className="h-4 w-4 text-primary/70 absolute top-4 right-4" />
                    <div>
                        <div className="text-2xl font-bold text-primary">{clientes?.length || 0}</div>
                        <div className="text-xs text-muted-foreground">Clientes Encontrados</div>
                    </div>
                </CardContent>
            </Card>
        </div>

      {isError ? (
        <ErrorState title="Erro ao Carregar Clientes" description="Houve um problema ao buscar os dados. Tente novamente." onRetry={refetch} />
      ) : (
        <DataTable
          columns={columns}
          data={clientes}
          isLoading={isLoading}
          emptyState={
            <EmptyState 
              icon={Users} 
              title={searchTerm ? "Nenhum Cliente Encontrado" : "Nenhum Cliente Cadastrado"} 
              description={searchTerm ? `Não foram encontrados clientes para \"${searchTerm}\".` : "Clique em \"Novo Cliente\" para começar."}
            />
          }
        />
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
              <DialogTitle>{currentCliente.id ? "Editar Cliente" : "Adicionar Novo Cliente"}</DialogTitle>
              <DialogDescription>{currentCliente.id ? "Altere os detalhes do cliente." : "Preencha para adicionar um novo cliente."}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 py-4">
            <div className="space-y-2 md:col-span-12">
              <Label>Nome <span className="text-red-500">*</span></Label>
              <Input placeholder="Nome completo do cliente" value={currentCliente.nome || ""} onChange={(e) => setCurrentCliente({ ...currentCliente, nome: e.target.value })} />
            </div>

            <div className="space-y-2 md:col-span-3">
              <Label>CPF</Label>
              <MaskedInput mask="000.000.000-00" placeholder="000.000.000-00" value={currentCliente.cpf || ""} onAccept={(value) => setCurrentCliente({ ...currentCliente, cpf: value.toString() })} />
            </div>

            <div className="space-y-2 md:col-span-3">
              <Label>Telefone <span className="text-red-500">*</span></Label>
              <MaskedInput mask="(00) 00000-0000" placeholder="(99) 99999-9999" value={currentCliente.telefone || ""} onAccept={(value) => setCurrentCliente({ ...currentCliente, telefone: value.toString() })} />
            </div>

            <div className="space-y-2 md:col-span-6">
              <Label>E-mail</Label>
              <Input type="email" placeholder="email@dominio.com" value={currentCliente.email || ""} onChange={(e) => setCurrentCliente({ ...currentCliente, email: e.target.value })} />
            </div>

            <div className="space-y-2 md:col-span-3 relative">
              <Label>CEP</Label>
              {isCepLoading && <Loader2 className="h-4 w-4 animate-spin absolute top-1/2 right-3 mt-1" />}
              <MaskedInput mask="00000-000" placeholder="00000-000" value={currentCliente.cep || ""} onAccept={handleCepChange} />
            </div>

            <div className="space-y-2 md:col-span-6">
              <Label>Endereço</Label>
              <Input placeholder="Rua, bairro" value={currentCliente.endereco || ""} onChange={(e) => setCurrentCliente({ ...currentCliente, endereco: e.target.value })} disabled={isCepLoading} />
            </div>

            <div className="space-y-2 md:col-span-3">
              <Label>Número</Label>
              <Input placeholder="Ex: 123, S/N" value={currentCliente.numero || ""} onChange={(e) => setCurrentCliente({ ...currentCliente, numero: e.target.value })} />
            </div>

            <div className="space-y-2 md:col-span-10">
              <Label>Cidade</Label>
              <Input placeholder="Sua cidade" value={currentCliente.cidade || ""} onChange={(e) => setCurrentCliente({ ...currentCliente, cidade: e.target.value })} disabled={isCepLoading} />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>UF</Label>
              <Input placeholder="UF" value={currentCliente.uf || ""} onChange={(e) => setCurrentCliente({ ...currentCliente, uf: e.target.value })} disabled={isCepLoading} />
            </div>

            <div className="space-y-2 md:col-span-12">
              <Label>Observações</Label>
              <Textarea placeholder="Detalhes adicionais sobre o cliente" value={currentCliente.observacoes || ""} onChange={(e) => setCurrentCliente({ ...currentCliente, observacoes: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={!isFormValid || isSaving}><Save className="h-4 w-4 mr-2" />{currentCliente.id ? "Salvar Alterações" : "Salvar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
