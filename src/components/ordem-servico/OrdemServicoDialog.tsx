
import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Save, Lock, Unlock, Printer, ClipboardList, Loader2, PlusCircle, CheckCircle, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/ui/PageHeader";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Combobox } from "@/components/ui/Combobox";
import { CurrencyInput } from "@/components/ui/currency-input";
import { DatePicker } from "@/components/ui/date-picker";
import GestaoItens from "./GestaoItens";
import { BuscaItensDialog } from "./BuscaItensDialog";
import { formatCurrency } from "@/lib/utils";

import { ordemServicoService, OrdemServico, OrdemServicoComJoins, ItemOS } from "@/services/ordemServicoService";
import { clienteService, Cliente } from "@/services/clienteService";
import { statusOsService, StatusOs as StatusSistema } from "@/services/statusOsService";
import { tipoEquipamentoService, TipoEquipamento } from "@/services/tipoEquipamentoService";
import { marcaService, Marca } from "@/services/marcaService";

type OrdemServicoFormData = Omit<Partial<Omit<OrdemServico, 'data_os' | 'data_entrega' | 'itens_os' | 'valor_pago'>>, 'id'> & {
    id?: string | null;
    data_os: Date | undefined;
    data_entrega: Date | undefined;
    itens_os: Partial<ItemOS>[];
    valor_pago: number; // in cents
};

interface OrdemServicoDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  ordemServicoId: string | null;
}

const useDropdownData = () => {
    const { data: clientes = [], isError: isErrorClientes } = useQuery<Pick<Cliente, 'id' | 'nome'>>({
        queryKey: ['clientes-ativos'],
        queryFn: () => clienteService.getAll()
    });
    const { data: statusList = [], isError: isErrorStatus } = useQuery<StatusSistema[]>({
        queryKey: ['status-os'],
        queryFn: () => statusOsService.getAll()
    });
    const { data: equipamentos = [], isError: isErrorEquipamentos } = useQuery<TipoEquipamento[]>({
        queryKey: ['tipos-equipamentos'],
        queryFn: () => tipoEquipamentoService.getAll()
    });
    const { data: marcas = [], isError: isErrorMarcas } = useQuery<Marca[]>({
        queryKey: ['marcas'],
        queryFn: () => marcaService.getAll()
    });

    const hasError = isErrorClientes || isErrorStatus || isErrorEquipamentos || isErrorMarcas;

    return { clientes, statusList, equipamentos, marcas, hasError };
};

const initialFormData: OrdemServicoFormData = {
    itens_os: [],
    valor_pago: 0,
    data_os: new Date(),
    data_entrega: undefined,
};

export function OrdemServicoDialog({
  isOpen,
  onOpenChange,
  ordemServicoId,
}: OrdemServicoDialogProps) {

  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<OrdemServicoFormData>(initialFormData);
  const [isLocked, setIsLocked] = useState(true);
  const [isBuscaOpen, setIsBuscaOpen] = useState(false);

  const { clientes, statusList, equipamentos, marcas, hasError } = useDropdownData();

  const { data: fullOrdem, isLoading: isLoadingOs, isFetching: isFetchingOs, isSuccess } = useQuery<OrdemServicoComJoins | null>({
      queryKey: ['ordemServico', ordemServicoId],
      queryFn: () => ordemServicoId ? ordemServicoService.getById(ordemServicoId) : null,
      enabled: !!ordemServicoId && isOpen,
  });

  const { data: ordensPendentes, isFetching: isFetchingPendencias } = useQuery({
      queryKey: ['ordensPendentesCliente', formData.cliente_id],
      queryFn: () => clienteService.getOrdensPendentesPorCliente(formData.cliente_id!),
      enabled: !!formData.cliente_id,
  });

  const totalPendenteCliente = useMemo(() => {
    if (!ordensPendentes || ordensPendentes.length === 0) return 0;

    const outrasOrdensPendentes = ordemServicoId
        ? ordensPendentes.filter(os => os.id !== ordemServicoId)
        : ordensPendentes;

    return outrasOrdensPendentes.reduce((acc, os) => acc + (os.valor_restante || 0), 0);
  }, [ordensPendentes, ordemServicoId]);

  const { mutate: salvarOS, isPending: isSaving } = useMutation({
      mutationFn: (osData: Partial<OrdemServico> & { itens_os?: Partial<ItemOS>[] }) => ordemServicoService.save(osData),
      onSuccess: () => {
          toast.success("Ordem de Serviço salva com sucesso!");
          queryClient.invalidateQueries({ queryKey: ['ordensServico'] });
          queryClient.invalidateQueries({ queryKey: ['pendencias'] });
          queryClient.invalidateQueries({ queryKey: ['ordemServico', ordemServicoId] });
          queryClient.invalidateQueries({ queryKey: ['ordensPendentesCliente', formData.cliente_id] });
          onOpenChange(false);
      },
      onError: (error) => {
          toast.error(`Erro ao salvar: ${error.message}`);
      }
  });

  useEffect(() => {
    if (hasError) {
      toast.error("Erro ao carregar dados essenciais para o formulário.");
    }
  }, [hasError]);

  const statusAberto = useMemo(() => statusList.find(s => s.status?.toLowerCase() === 'aberto'), [statusList]);

  useEffect(() => {
    if (!isOpen) {
        setFormData(initialFormData);
        setIsLocked(true);
        return;
    }

    if (ordemServicoId) {
        if (isSuccess && fullOrdem) {
            setFormData({
                ...fullOrdem,
                data_os: fullOrdem.data_os ? new Date(fullOrdem.data_os) : new Date(),
                data_entrega: fullOrdem.data_entrega ? new Date(fullOrdem.data_entrega) : undefined,
                itens_os: fullOrdem.itens_os.map(item => ({
                    ...item,
                    valor_unitario: Math.round((item.valor_unitario || 0) * 100),
                    desconto: Math.round((item.desconto || 0) * 100),
                })) || [],
                valor_pago: fullOrdem.valor_pago ? Math.round(fullOrdem.valor_pago * 100) : 0,
            });
            setIsLocked(true);
        }
    } else {
        const initialStatusId = statusAberto?.id;
        setFormData({ ...initialFormData, status_id: initialStatusId });
        setIsLocked(false);
    }
}, [isOpen, ordemServicoId, fullOrdem, isSuccess, statusAberto]);

  const handleFieldChange = (field: keyof OrdemServicoFormData, value: any) => {
      setFormData(prev => ({ ...prev, [field]: value }));
  }

  const handleAddItems = (novosItens: ItemOS[]) => {
    const itensAtuais = formData.itens_os || [];
    handleFieldChange('itens_os', [...itensAtuais, ...novosItens]);
  }

  const totais = useMemo(() => {
    const totalItens = formData.itens_os?.reduce((acc, item) => acc + (item.valor_total || 0), 0) ?? 0;
    const entrada = formData.valor_pago / 100;
    return { totalLiquido: totalItens, entrada };
  }, [formData.itens_os, formData.valor_pago]);

  const onSubmit = () => {
    if (!formData.cliente_id) {
        toast.error("O cliente é obrigatório.");
        return;
    }
    if (!formData.itens_os || formData.itens_os.length === 0) {
        toast.error("A ordem de serviço deve conter pelo menos um item.");
        return;
    }

    const finalItens = formData.itens_os.map(item => ({
      ...item,
      valor_unitario: item.valor_unitario ? item.valor_unitario / 100 : 0,
      desconto: item.desconto ? item.desconto / 100 : 0,
    }));
    
    const submissionData = {
        id: formData.id,
        cliente_id: formData.cliente_id,
        status_id: formData.status_id,
        tipo_equipamento_id: formData.tipo_equipamento_id,
        marca_id: formData.marca_id,
        modelo: formData.modelo,
        defeito: formData.defeito,
        observacoes: formData.observacoes,
        data_os: formData.data_os?.toISOString(),
        data_entrega: formData.data_entrega?.toISOString(),
        valor_pago: totais.entrada,
        itens_os: finalItens,
    };

    salvarOS(submissionData);
  };
  
  const statusEntregue = useMemo(() => statusList.find(s => s.status?.toLowerCase() === 'entregue'), [statusList]);
  const statusAtual = useMemo(() => statusList.find(s => s.id === formData.status_id), [statusList, formData.status_id]);
  const isFinalizado = useMemo(() => statusAtual?.status?.toLowerCase() === 'finalizado' || statusAtual?.status?.toLowerCase() === 'aguardando retirada', [statusAtual]);

  const handleConfirmarEntrega = () => {
      if (!statusEntregue) {
          toast.error("Status 'Entregue' não encontrado. Não é possível confirmar a entrega.");
          return;
      }
      if (!formData.id) return;

      const submissionData = {
          id: formData.id,
          status_id: statusEntregue.id,
          data_entrega: new Date().toISOString(),
      };
      salvarOS(submissionData);
  }

  const osNumber = useMemo(() => fullOrdem?.os_number, [fullOrdem]);
  const isLoading = isLoadingOs || (ordemServicoId && isFetchingOs);

  const isNewOs = !ordemServicoId;
  const baseFieldDisabled = isSaving || (!isNewOs && isLocked);
  const clienteSelecionado = !!formData.cliente_id;
  const equipamentoSelecionado = !!formData.tipo_equipamento_id;
  const marcaSelecionada = !!formData.marca_id;
  const hasItems = formData.itens_os && formData.itens_os.length > 0;

  const isSaveButtonDisabled = isSaving || (!isNewOs && isLocked) || !clienteSelecionado || !hasItems;

  const dialogTitle = ordemServicoId ? `Ordem de Serviço Nº ${osNumber}` : "Nova Ordem de Serviço";
  const dialogDescription = ordemServicoId ? "Edite os detalhes da OS ou visualize o histórico." : "Preencha os campos para criar uma nova OS.";

  return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="dialog-glass max-w-6xl max-h-[90vh] flex flex-col p-0">
          <DialogHeader className="sr-only">
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>{dialogDescription}</DialogDescription>
          </DialogHeader>

        <PageHeader 
            className="border-b !border-primary/20"
            title={dialogTitle}
            description={dialogDescription}
            icon={isLoading ? <Loader2 className="w-6 h-6 text-white animate-spin" /> : ClipboardList}
            showBackButton
            onBackButtonClick={() => onOpenChange(false)}
          >
              {ordemServicoId && (
                  <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="h-4 w-4 mr-2" /> Imprimir</Button>
                      <Button variant="outline" size="sm" onClick={() => setIsLocked(!isLocked)} disabled={isSaving}>
                          {isLocked ? <Unlock className="h-4 w-4 mr-2" /> : <Lock className="h-4 w-4 mr-2" />}
                          {isLocked ? "Desbloquear" : "Bloquear"}
                      </Button>
                  </div>
              )}
          </PageHeader>

          {isLoading && !fullOrdem ? (
            <div className="flex-grow flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : (
            <div className="flex-grow overflow-y-auto p-6">
              <Card className="card-glass">
                <CardContent className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      <div className="md:col-span-4 flex flex-col gap-2">
                          <Label className="pl-1">Cliente <span className="text-red-500">*</span></Label>
                          <Combobox
                              options={clientes.map(c => ({ value: c.id, label: c.nome || '' })) || []}
                              value={formData.cliente_id || ''}
                              onSelect={(value) => handleFieldChange('cliente_id', value)}
                              placeholder="Selecione um cliente..."
                              searchPlaceholder="Buscar cliente..."
                              emptyPlaceholder="Nenhum cliente encontrado."
                              disabled={baseFieldDisabled}
                          />
                      </div>
                      <div className="md:col-span-2 flex flex-col gap-2">
                          <Label className="pl-1">Status da OS</Label>
                          <Combobox
                              options={statusList.map(s => ({ value: s.id, label: s.status || '' })) || []}
                              value={formData.status_id || ''}
                              onSelect={(value) => handleFieldChange('status_id', value)}
                              placeholder="Selecione..."
                              searchPlaceholder="Buscar status..."
                              emptyPlaceholder="Nenhum status."
                              disabled={baseFieldDisabled || !clienteSelecionado}
                          />
                      </div>
                      <div className="md:col-span-3 flex flex-col gap-2">
                          <Label className="pl-1">Data de Entrada</Label>
                          <DatePicker selected={formData.data_os} onSelect={(value) => handleFieldChange('data_os', value)} disabled={baseFieldDisabled || !clienteSelecionado} />
                      </div>
                      <div className="md:col-span-3 flex flex-col gap-2">
                          <Label className="pl-1">Data de Entrega</Label>
                          <DatePicker
                              selected={formData.data_entrega}
                              onSelect={(value) => handleFieldChange('data_entrega', value)}
                              fromDate={formData.data_os}
                              disabled={baseFieldDisabled || !clienteSelecionado}
                          />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      <div className="md:col-span-4 flex flex-col gap-2">
                          <Label className="pl-1">Tipo de Equipamento</Label>
                          <Combobox
                              options={equipamentos.map(e => ({ value: e.id, label: e.tipo })) || []}
                              value={formData.tipo_equipamento_id || ''}
                              onSelect={(value) => handleFieldChange('tipo_equipamento_id', value)}
                              placeholder="Selecione um tipo..."
                              searchPlaceholder="Buscar tipo..."
                              emptyPlaceholder="Nenhum tipo."
                              disabled={baseFieldDisabled || !clienteSelecionado}
                          />
                      </div>
                      <div className="md:col-span-4 flex flex-col gap-2">
                          <Label className="pl-1">Marca</Label>
                          <Combobox
                              options={marcas.map(m => ({ value: m.id, label: m.marca })) || []}
                              value={formData.marca_id || ''}
                              onSelect={(value) => handleFieldChange('marca_id', value)}
                              placeholder="Selecione uma marca..."
                              searchPlaceholder="Buscar marca..."
                              emptyPlaceholder="Nenhuma marca."
                              disabled={baseFieldDisabled || !equipamentoSelecionado}
                          />
                      </div>
                      <div className="md:col-span-4 flex flex-col gap-2">
                          <Label className="pl-1">Modelo</Label>
                          <Input value={formData.modelo || ''} onChange={(e) => handleFieldChange('modelo', e.target.value)} placeholder="Ex: Inspiron 15 5500, SN: 1234ABCD" disabled={baseFieldDisabled || !marcaSelecionada} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-2">
                          <Label className="pl-1">Problema Relatado</Label>
                          <Textarea value={formData.defeito || ''} onChange={(e) => handleFieldChange('defeito', e.target.value)} placeholder="Descrição do cliente..." rows={3} disabled={baseFieldDisabled || !marcaSelecionada} />
                      </div>
                      <div className="flex flex-col gap-2">
                          <Label className="pl-1">Observações Técnicas</Label>
                          <Textarea value={formData.observacoes || ''} onChange={(e) => handleFieldChange('observacoes', e.target.value)} placeholder="Condição do aparelho, avarias..." rows={3} disabled={baseFieldDisabled || !marcaSelecionada} />
                      </div>
                    </div>
                </CardContent>

                <GestaoItens
                    itens={formData.itens_os as ItemOS[]}
                    onItensChange={(value) => handleFieldChange('itens_os', value)}
                    readonly={baseFieldDisabled || !marcaSelecionada}
                />
              </Card>
            </div>
          )}

            <DialogFooter className="bg-muted/50 p-4 flex justify-between items-end gap-4 border-t !border-primary/20">
                <div className="flex-shrink-0">
                    {!(isSaving || (!isNewOs && isLocked)) && (
                        <Button
                            variant="outline"
                            onClick={() => setIsBuscaOpen(true)}
                            className="bg-cyber-background border-2 border-green-500/80 text-white hover:bg-green-600 hover:text-white hover:border-green-600 group"
                            disabled={baseFieldDisabled || !marcaSelecionada}
                        >
                            <PlusCircle className="h-4 w-4 mr-2 transition-transform group-hover:rotate-90" />
                            Produto/Serviço
                        </Button>
                    )}
                </div>

                <div className="flex-grow flex items-end justify-center gap-6">
                    <div className="w-48 p-2 bg-muted/40 rounded-lg border">
                        <div className="flex flex-col items-center text-sm">
                            <span className="text-muted-foreground">Total da Ordem</span>
                            <span className="text-orange-400 text-lg font-bold">
                                {formatCurrency(totais.totalLiquido)}
                            </span>
                        </div>
                    </div>
                    <div className="w-48 p-2 bg-muted/40 rounded-lg border">
                        <div className="flex flex-col items-center text-sm">
                            <span className="text-muted-foreground">Total Pendente Cliente</span>
                            <span className="text-red-400 text-lg font-bold">
                                {isFetchingPendencias ? (
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                    formatCurrency(totalPendenteCliente)
                                )}
                            </span>
                        </div>
                    </div>
                    <div className="w-48 flex flex-col gap-1">
                        <Label htmlFor="entrada" className="text-muted-foreground text-xs text-center">Valor Pago (Entrada)</Label>
                        <CurrencyInput
                            id="entrada"
                            value={formData.valor_pago}
                            onValueChange={(value) => handleFieldChange('valor_pago', value)}
                            disabled={baseFieldDisabled || !hasItems}
                            className="font-bold h-9 text-lg text-green-400 text-center bg-background/50 border rounded-md w-full disabled:opacity-50"
                        />
                    </div>
                </div>

                <div className="flex-shrink-0">
                    {isFinalizado ? (
                        <Button
                            onClick={handleConfirmarEntrega}
                            variant="success"
                            disabled={isSaving}
                            className="w-48"
                        >
                            {isSaving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                            {isSaving ? "Processando..." : "Confirmar Entrega"}
                        </Button>
                    ) : (
                        <Button
                            type="submit"
                            onClick={onSubmit}
                            variant="cyber"
                            disabled={isSaveButtonDisabled}
                            className="w-48"
                        >
                            {isSaving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                            {isSaving ? "Salvando..." : "Salvar"}
                        </Button>
                    )}
                </div>
            </DialogFooter>

            <BuscaItensDialog
                isOpen={isBuscaOpen}
                onOpenChange={setIsBuscaOpen}
                onAddItems={handleAddItems}
            />
        </DialogContent>
      </Dialog>
  );
}
