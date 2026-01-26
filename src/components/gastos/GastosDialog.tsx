import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CurrencyInput } from '@/components/ui/currency-input';
import { DatePicker } from '@/components/ui/date-picker';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

import { gastoService, GASTO_CATEGORIAS } from '@/services/gastoService';
import type { Gasto, GastoCategoria } from '@/services/gastoService';

// Abordagem mais limpa e segura para o Zod
const CATEGORIA_VALUES = [
  GASTO_CATEGORIAS.ESSENCIAL,
  GASTO_CATEGORIAS.SUPERFLUO,
  GASTO_CATEGORIAS.INVESTIMENTO,
] as const;

const gastoSchema = z.object({
  descricao: z.string().min(3, 'A descrição deve ter pelo menos 3 caracteres.'),
  categoria: z.enum(CATEGORIA_VALUES),
  valor: z.number().min(0.01, 'O valor deve ser maior que zero.'),
  data: z.date({ required_error: 'A data é obrigatória.' }),
});

type GastoFormValues = z.infer<typeof gastoSchema>;

interface GastosDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  gasto?: Gasto | null;
}

export function GastosDialog({ isOpen, onOpenChange, gasto }: GastosDialogProps) {
  const queryClient = useQueryClient();

  const form = useForm<GastoFormValues>({
    resolver: zodResolver(gastoSchema),
    defaultValues: {
      descricao: '',
      categoria: GASTO_CATEGORIAS.ESSENCIAL,
      valor: 0,
      data: new Date(),
    },
  });

  useEffect(() => {
    if (isOpen) {
        if (gasto) {
            form.reset({
                descricao: gasto.descricao,
                categoria: gasto.categoria as GastoCategoria,
                valor: gasto.valor,
                data: new Date(gasto.data!),
            });
        } else {
            form.reset({
                descricao: '',
                categoria: GASTO_CATEGORIAS.ESSENCIAL,
                valor: 0,
                data: new Date(),
            });
        }
    }
  }, [gasto, isOpen, form]);

  const mutation = useMutation({
    mutationFn: (values: GastoFormValues) => {
        const payload = {
            ...values,
            data: values.data.toISOString(),
        };
        if (gasto?.id) {
            return gastoService.updateGasto(gasto.id, payload);
        }
        return gastoService.createGasto(payload);
    },
    onSuccess: () => {
      toast.success(gasto ? 'Gasto atualizado com sucesso!' : 'Gasto criado com sucesso!');
      queryClient.invalidateQueries({ queryKey: ['gastos'] });
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error('Erro ao salvar o gasto.', {
        description: error.message,
      });
    },
  });

  const onSubmit = (data: GastoFormValues) => {
    mutation.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{gasto ? 'Editar Gasto' : 'Adicionar Gasto'}</DialogTitle>
          <DialogDescription>
            {gasto ? 'Altere as informações do seu gasto.' : 'Preencha os detalhes para um novo gasto.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
            <FormField
              control={form.control}
              name="descricao"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Compra de material" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="categoria"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma categoria" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.values(GASTO_CATEGORIAS).map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="valor"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valor</FormLabel>
                  <FormControl>
                     <CurrencyInput 
                        value={field.value}
                        onValueChange={(value) => field.onChange(value || 0)}
                     />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="data"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data</FormLabel>
                  <FormControl>
                    <DatePicker date={field.value} setDate={field.onChange} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? 'Salvando...' : 'Salvar'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
