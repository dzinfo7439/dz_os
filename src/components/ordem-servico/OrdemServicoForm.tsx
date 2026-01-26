import React, { useEffect, useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Save, Loader2, Printer, Lock, Unlock } from "lucide-react";
import { toast } from "sonner";

// Components UI
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Combobox } from "@/components/ui/Combobox";
import { CurrencyInput } from "@/components/ui/currency-input";
import { DatePicker } from "@/components/ui/date-picker";
import GestaoItens, { OrdemItem } from "./GestaoItens";
import { Card } from "@/components/ui/card";

// Services and Types
import { ordemServicoService, OrdemServico, OrdemServicoComJoins } from "@/services/ordemServicoService";
import { useDropdownData } from "@/hooks/useDropdownData";

type OrdemServicoFormData = Partial<Omit<OrdemServico, 'data_os' | 'data_entrega' | 'itens'>> & {
    data_os: Date | undefined;
    data_entrega: Date | undefined;
    itens: OrdemItem[];
};

interface OrdemServicoFormProps {
  ordemId?: string | null;
  initialData: Partial<OrdemServicoFormData>;
  isDialogLocked: boolean;
  onClose: () => void;
  onSaveSuccess: () => void;
}

export function OrdemServicoForm({
  ordemId,
  initialData,
  isDialogLocked,
  onClose,
  onSaveSuccess
}: OrdemServicoFormProps) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<OrdemServicoFormData>({ itens: [], data_os: new Date(), ...initialData });
  const [isFormLocked, setIsFormLocked] = useState(isDialogLocked);

  const { clientes, statusList, equipamentos, marcas, hasError: hasDropdownError } = useDropdownData();

  const { data: fullOrdem, isLoading: isLoadingOs, isFetching: isFetchingOs } = useQuery<OrdemServicoComJoins | null>({
    queryKey: ['ordemServico', ordemId],
    queryFn: () => (ordemId ? ordemServicoService.getById(ordemId) : null),
    enabled: !!ordemId,
  });

  useEffect(() => {
    if (fullOrdem) {
      setFormData({
        id: fullOrdem.id,
        cliente_id: fullOrdem.cliente_id,
        status_id: fullOrdem.status_id,
        tipo_equipamento_id: fullOrdem.tipo_equipamento_id,
        marca_id: fullOrdem.marca_id,
        modelo: fullOrdem.modelo,
        defeito: fullOrdem.defeito,
        observacoes: fullOrdem.observacoes,
        valor_pago: fullOrdem.valor_pago,
        itens: fullOrdem.itens_os?.map(i => ({...i, tipo_item: i.tipo_item as 'PRODUTO' | 'SERVICO'})) || [],
        data_os: fullOrdem.data_os ? new Date(fullOrdem.data_os) : new Date(),
        data_entrega: fullOrdem.data_entrega ? new Date(fullOrdem.data_entrega) : undefined,
      });
    } else {
      setFormData({ 
        ...initialData,
        itens: [], 
        data_os: new Date(), 
      });
    }
    setIsFormLocked(isDialogLocked);
  }, [fullOrdem, initialData, isDialogLocked]);

  const { mutate: salvarOS, isPending: isSaving } = useMutation({
    mutationFn: (osData: Partial<OrdemServico>) => ordemServicoService.upsert(osData),
    onSuccess: () => {
      toast.success("Ordem de Serviço salva com sucesso!");
      queryClient.invalidateQueries({ queryKey: ['ordensServico'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardData'] });
      onSaveSuccess();
      onClose();
    },
    onError: (error) => {
      toast.error(`Erro ao salvar: ${error.message}`);
    },
  });

  const totais = useMemo(() => {
    const totalItens = formData.itens?.reduce((acc, item) => acc + (item.valor_total || 0), 0) ?? 0;
    const entrada = formData.valor_pago || 0;
    const pendente = totalItens - entrada;
    return { totalLiquido: totalItens, entrada, pendente };
  }, [formData.itens, formData.valor_pago]);

  const handleFieldChange = (field: keyof OrdemServicoFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const onSubmit = () => {
    if (!formData.cliente_id) {
      toast.error("O cliente é obrigatório.");
      return;
    }
    const submissionData: Partial<OrdemServico> = {
      ...formData,
      valor_total: totais.totalLiquido,
      valor_restante: totais.pendente,
      data_os: formData.data_os ? formData.data_os.toISOString() : new Date().toISOString(),
      data_entrega: formData.data_entrega ? formData.data_entrega.toISOString() : null,
      itens_os: formData.itens,
    };
    salvarOS(submissionData);
  };

  const isLoading = isLoadingOs || isFetchingOs;

  if (hasDropdownError) {
      toast.error("Erro ao carregar dados essenciais para o formulário.");
      return <div className="text-red-500 p-4">Não foi possível carregar os dados essenciais. Verifique sua conexão.</div>;
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-end p-4 bg-muted/50 rounded-t-lg">
        {ordemId && (
          <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="h-4 w-4 mr-2" /> Imprimir</Button>
              <Button variant="outline" size="sm" onClick={() => setIsFormLocked(!isFormLocked)}>
                  {isFormLocked ? <Unlock className="h-4 w-4 mr-2" /> : <Lock className="h-4 w-4 mr-2" />}
                  {isFormLocked ? "Desbloquear" : "Bloquear"}
              </Button>
          </div>
        )}
      </div>
      
      {isLoading ? (
        <div className="flex-grow flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="flex-grow overflow-y-auto px-6 space-y-6 pt-6">
          <fieldset disabled={isFormLocked || isSaving} className="space-y-6 disabled:opacity-70 transition-opacity">
            
            <Card className="border-2 border-dashed border-red-500 p-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    <div className="md:col-span-5 space-y-2">
                        <Label>Cliente <span className="text-red-500">*</span></Label>
                        <Combobox
                            options={clientes.map(c => ({ value: c.id, label: c.nome || '''' })) || []}
                            value={formData.cliente_id}
                            onSelect={(value) => handleFieldChange('cliente_id', value)}
                            placeholder="Selecione um cliente..."
                            searchPlaceholder="Buscar cliente..."
                            emptyPlaceholder="Nenhum cliente encontrado."
                        />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                        <Label>Status da OS</Label>
                        <Combobox
                            options={statusList.map(s => ({ value: s.id, label: s.status || '''' })) || []}
                            value={formData.status_id}
                            onSelect={(value) => handleFieldChange('status_id', value)}
                            placeholder="Selecione..."
                            searchPlaceholder="Buscar status..."
                            emptyPlaceholder="Nenhum status."
                        />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                        <Label>Data de Entrada</Label>
                        <DatePicker selected={formData.data_os} onSelect={(value) => handleFieldChange('data_os', value)} />
                    </div>
                    <div className="md:col-span-3 space-y-2">
                        <Label>Data de Entrega</Label>
                        <DatePicker selected={formData.data_entrega} onSelect={(value) => handleFieldChange('data_entrega', value)} />
                    </div>
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tipo de Equipamento</Label>
                <Combobox
                  options={equipamentos.map(e => ({ value: e.id, label: e.tipo })) || []}
                  value={formData.tipo_equipamento_id}
                  onSelect={(value) => handleFieldChange('tipo_equipamento_id', value)}
                  placeholder="Selecione um tipo..."
                  searchPlaceholder="Buscar tipo..."
                  emptyPlaceholder="Nenhum tipo."
                />
              </div>
              <div className="space-y-2">
                <Label>Marca</Label>
                <Combobox
                  options={marcas.map(m => ({ value: m.id, label: m.marca })) || []}
                  value={formData.marca_id}
                  onSelect={(value) => handleFieldChange('marca_id', value)}
                  placeholder="Selecione uma marca..."
                  searchPlaceholder="Buscar marca..."
                  emptyPlaceholder="Nenhuma marca."
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Modelo</Label>
              <Input value={formData.modelo || ''} onChange={(e) => handleFieldChange('modelo', e.target.value)} placeholder="Ex: Inspiron 15 5500, SN: 1234ABCD" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Problema Relatado</Label>
                <Textarea value={formData.defeito || ''} onChange={(e) => handleFieldChange('defeito', e.target.value)} placeholder="Descrição do cliente..." rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Observações Técnicas</Label>
                <Textarea value={formData.observacoes || ''} onChange={(e) => handleFieldChange('observacoes', e.target.value)} placeholder="Condição do aparelho, avarias..." rows={3} />
              </div>
            </div>
            
            <GestaoItens
              itens={formData.itens || []}
              onItensChange={(value) => handleFieldChange('itens', value)}
              readonly={isFormLocked}
            />
          </fieldset>
        </div>
      )}

      <div className="bg-muted/50 p-4 rounded-b-lg mt-auto flex-shrink-0 border-t border-border/50">
        <div className="grid grid-cols-5 gap-4 items-center w-full">
            <div className="space-y-1 text-center col-span-2">
                <Label className="text-muted-foreground text-xs">Total da Ordem</Label>
                <div className="font-bold text-lg text-blue-400">{totais.totalLiquido.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            </div>
            <div className="space-y-1 text-center col-span-2">
                <Label htmlFor="entrada" className="text-muted-foreground text-xs">Valor Pago (Entrada)</Label>
                <CurrencyInput
                  id="entrada"
                  value={formData.valor_pago}
                  onValueChange={(value) => handleFieldChange('valor_pago', value)}
                  disabled={isFormLocked || isSaving}
                  className="font-bold h-9 text-lg text-green-400 text-center bg-background/50 border border-slate-700 rounded-md w-full disabled:opacity-50"
                />
            </div>
            <div className="space-y-1 text-center col-span-1">
                <Label className="text-muted-foreground text-xs">Pendente</Label>
                <div className="font-bold text-lg text-red-400">{totais.pendente.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
            </div>
        </div>

        <div className="flex-shrink-0 flex justify-end mt-4">
          {!isFormLocked && (
            <Button
              type="submit"
              onClick={onSubmit}
              variant="cyber"
              disabled={!formData.cliente_id || isSaving}
            >
              {isSaving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
              {isSaving ? "Salvando..." : (ordemId ? "Salvar Alterações" : "Salvar OS")}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
