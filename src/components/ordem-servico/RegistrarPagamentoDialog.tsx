
import { useEffect, useState, useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ordemServicoService, OrdemServicoComJoins } from "@/services/ordemServicoService";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CurrencyInput } from "@/components/ui/currency-input";
import { DatePicker } from "@/components/ui/date-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";

interface RegistrarPagamentoDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  ordemServico: OrdemServicoComJoins | null;
}

const FORMAS_PAGAMENTO = ["Dinheiro", "PIX", "Débito", "Crédito"];

export const RegistrarPagamentoDialog = ({ isOpen, onOpenChange, ordemServico }: RegistrarPagamentoDialogProps) => {
  const queryClient = useQueryClient();
  const [valorPagoEmCentavos, setValorPagoEmCentavos] = useState<number | undefined>();
  const [dataPagamento, setDataPagamento] = useState<Date | undefined>(new Date());
  const [formaPagamento, setFormaPagamento] = useState<string | undefined>();

  const valorRestanteInicial = useMemo(() => ordemServico?.valor_restante ?? 0, [ordemServico]);

  useEffect(() => {
    if (isOpen) {
        setValorPagoEmCentavos(Math.round(valorRestanteInicial * 100));
        setDataPagamento(new Date());
        setFormaPagamento(FORMAS_PAGAMENTO[0]);
    }
  }, [isOpen, valorRestanteInicial]);

  const { mutate: registrarPagamento, isPending } = useMutation({
    mutationFn: async ({ valorPago, ordem, data, forma }: { valorPago: number; ordem: OrdemServicoComJoins, data?: Date, forma?: string }) => {
      const novoTotalPago = (ordem.valor_pago ?? 0) + valorPago;
      const valorTotalDaOS = ordem.valor_total ?? 0;

      const updatePayload: Partial<OrdemServicoComJoins> = {
        id: ordem.id,
        valor_pago: novoTotalPago,
        data_pagamento: data?.toISOString() ?? new Date().toISOString(),
        forma_pagamento: forma ?? null,
      };
      
      if (novoTotalPago.toFixed(2) >= valorTotalDaOS.toFixed(2)) {
        const statusFinalizadoId = await ordemServicoService.getStatusFinalizadoId();
        if (statusFinalizadoId) {
          updatePayload.status_id = statusFinalizadoId;
          updatePayload.data_conclusao = new Date().toISOString();
        } else {
          console.warn("ID do status finalizado não encontrado. A OS não será movida automaticamente.");
        }
      }

      return ordemServicoService.save(updatePayload);
    },
    onSuccess: () => {
      toast.success("Pagamento registrado e OS atualizada com sucesso!");
      queryClient.invalidateQueries({ queryKey: ["ordensServico"] });
      queryClient.invalidateQueries({ queryKey: ["pendencias"] });
      queryClient.invalidateQueries({ queryKey: ["capaData"] });
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error("Erro ao registrar pagamento.", {
        description: `Falha ao atualizar a OS: ${error.message}.`,
      });
    },
  });

  const handleRegistrarPagamento = () => {
    if (!ordemServico) return;

    const valorPagoCentavos = valorPagoEmCentavos ?? 0;
    if (valorPagoCentavos <= 0) {
      toast.warning("O valor pago deve ser maior que zero.");
      return;
    }
    
    const valorRestanteCentavos = Math.round(valorRestanteInicial * 100);
    if (valorPagoCentavos > valorRestanteCentavos) {
      toast.warning(`O valor pago (R$ ${formatCurrency(valorPagoCentavos/100)}) não pode ser maior que o valor restante (R$ ${formatCurrency(valorRestanteInicial)}).`);
      return;
    }

    registrarPagamento({ 
        valorPago: valorPagoCentavos / 100,
        ordem: ordemServico,
        data: dataPagamento,
        forma: formaPagamento
    });
  };
  
  const handleCloseDialog = (open: boolean) => {
      if (!open) {
          setValorPagoEmCentavos(undefined); 
          setDataPagamento(undefined);
          setFormaPagamento(undefined);
      }
      onOpenChange(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleCloseDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Registrar Pagamento da OS #{ordemServico?.os_number}</DialogTitle>
          <DialogDescription>Cliente: {ordemServico?.cliente?.nome ?? 'N/A'}</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 my-4 text-sm">
          <div>
            <Label>Valor Total</Label>
            <p className="font-bold text-blue-400 text-lg">{formatCurrency(ordemServico?.valor_total)}</p>
          </div>
          <div className="text-right">
            <Label>Valor Restante</Label>
            <p className="font-bold text-red-500 text-lg">{formatCurrency(valorRestanteInicial)}</p>
          </div>
        </div>

        <div className="space-y-4">
            <div>
              <Label htmlFor="valorPago" className="text-sm font-medium">Valor a Pagar Agora:</Label>
              <CurrencyInput 
                id="valorPago"
                value={valorPagoEmCentavos}
                onValueChange={setValorPagoEmCentavos}
                onFocus={(e) => e.target.select()}
                autoFocus
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <Label htmlFor="formaPagamento">Forma de Pagamento</Label>
                    <Select value={formaPagamento} onValueChange={setFormaPagamento}>
                        <SelectTrigger id="formaPagamento">
                            <SelectValue placeholder="Selecione..." />
                        </SelectTrigger>
                        <SelectContent>
                            {FORMAS_PAGAMENTO.map(forma => (
                                <SelectItem key={forma} value={forma}>{forma}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <Label htmlFor="dataPagamento">Data do Pagamento</Label>
                    <DatePicker id="dataPagamento" date={dataPagamento} setDate={setDataPagamento} />
                </div>
            </div>
        </div>

        <DialogFooter className="mt-6">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={isPending}>Cancelar</Button>
          <Button onClick={handleRegistrarPagamento} disabled={isPending} variant="cyber">
            {isPending ? "Registrando..." : "Registrar Pagamento"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
