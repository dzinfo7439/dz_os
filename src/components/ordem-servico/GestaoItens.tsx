
import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CurrencyInput } from '@/components/ui/currency-input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

import { ItemOS as OrdemItem } from '@/services/ordemServicoService';
import { formatCurrency } from '@/lib/utils';

interface GestaoItensProps {
  itens: OrdemItem[];
  onItensChange: (itens: OrdemItem[]) => void;
  readonly?: boolean;
}

const gridColsStyle = "grid grid-cols-[1fr_100px_130px_130px_130px_60px] gap-4 items-center";

const GestaoItens: React.FC<GestaoItensProps> = ({ itens, onItensChange, readonly = false }) => {
  const [deleteAlert, setDeleteAlert] = useState<{ isOpen: boolean; index: number | null }>({ isOpen: false, index: null });

  const handleItemChange = (index: number, field: keyof OrdemItem, value: any) => {
    const novosItens = [...itens];
    const item = { ...novosItens[index] };

    (item[field] as any) = value;

    if (field === 'quantidade' || field === 'valor_unitario' || field === 'desconto') {
      const quantidade = Number(item.quantidade) || 0;
      const valorUnitario = item.valor_unitario ? item.valor_unitario / 100 : 0;
      const desconto = item.desconto ? item.desconto / 100 : 0;
      item.valor_total = (quantidade * valorUnitario) - desconto;
    }
    
    novosItens[index] = item;
    onItensChange(novosItens);
  };

  const handleRemoveItem = (index: number) => {
    onItensChange(itens.filter((_, i) => i !== index));
  };

  const confirmDelete = () => {
    if (deleteAlert.index !== null) {
        handleRemoveItem(deleteAlert.index);
        setDeleteAlert({ isOpen: false, index: null });
    }
  }

  return (
    <>
      <div className="p-4 border-t">
          {/* Cabeçalho da Lista de Itens */}
          {itens.length > 0 && (
              <div className={`${gridColsStyle} font-semibold text-sm text-muted-foreground bg-transparent py-2 rounded-md mb-3`}>
                  <div className="pl-4">Descrição</div>
                  <div className="text-center">Qtd</div>
                  <div className="text-center">Vl. Unitário</div>
                  <div className="text-center">Desconto</div>
                  <div className="text-center">Total</div>
                  <div></div>
              </div>
          )}

          {/* Lista de Itens Adicionados */}
          <div className="flex flex-col gap-3">
              {itens.map((item, index) => (
                  <div key={item.id || `new-item-${index}`} className={`${gridColsStyle}`}>
                      <div className="pl-2 font-medium bg-muted/20 h-9 flex items-center rounded-md border border-input truncate" title={item.descricao}>{item.descricao}</div>
                      
                      <Input
                          type="number"
                          value={item.quantidade}
                          onChange={(e) => handleItemChange(index, 'quantidade', parseFloat(e.target.value) || 0)}
                          readOnly={readonly}
                          className="text-center h-9 border-input [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          min={1}
                      />
                      
                      <CurrencyInput
                          value={item.valor_unitario || 0}
                          onValueChange={(value) => handleItemChange(index, 'valor_unitario', value)}
                          readOnly={readonly}
                          className="h-9 border-input text-center"
                      />

                      <CurrencyInput
                          value={item.desconto || 0}
                          onValueChange={(value) => handleItemChange(index, 'desconto', value)}
                          readOnly={readonly}
                          className="h-9 border-input text-center"
                      />

                      <div className="text-center font-semibold text-green-400 bg-muted/20 h-9 flex items-center justify-center rounded-md border border-transparent">
                          {formatCurrency(item.valor_total || 0)}
                      </div>

                      {!readonly && (
                          <div className="text-center">
                              <Button variant="ghost" size="icon" onClick={() => setDeleteAlert({ isOpen: true, index })} className="hover:bg-destructive/10 h-9 w-9">
                                  <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                          </div>
                      )}
                  </div>
              ))}
              {itens.length === 0 && (
                  <div className="text-center text-muted-foreground py-10">
                      Nenhum item adicionado à Ordem de Serviço.
                  </div>
              )}
          </div>
        </div>

      <AlertDialog open={deleteAlert.isOpen} onOpenChange={(isOpen) => setDeleteAlert({ isOpen, index: null })}>
          <AlertDialogContent>
              <AlertDialogHeader>
                  <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                  <AlertDialogDescription>
                      Esta ação removerá o item permanentemente da ordem de serviço. Isso não pode ser desfeito.
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={confirmDelete}>Excluir</AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default GestaoItens;
