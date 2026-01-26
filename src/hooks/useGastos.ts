
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { gastoService } from '@/services/gastoService';
import { Gasto } from '@/types';
import { toast } from 'sonner';

export type GastoPayload = Omit<Gasto, 'id' | 'created_at'>;

const GASTOS_QUERY_KEY = 'gastos';

/**
 * Hook para buscar todos os gastos.
 */
export const useGetGastos = () => {
  return useQuery<Gasto[], Error>({
    queryKey: [GASTOS_QUERY_KEY],
    queryFn: gastoService.getGastos, // Corrigido para o nome correto da função
    staleTime: 1000 * 60 * 5, // Cache de 5 minutos
  });
};

/**
 * Hook para criar um novo gasto.
 */
export const useCreateGasto = () => {
  const queryClient = useQueryClient();
  return useMutation<Gasto, Error, GastoPayload>({
    mutationFn: gastoService.createGasto, // Corrigido para o nome correto da função
    onSuccess: () => {
      toast.success('Gasto adicionado com sucesso!');
      queryClient.invalidateQueries({ queryKey: [GASTOS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ['dashboardData'] });
    },
    onError: (error) => {
      toast.error(`Erro ao adicionar gasto: ${error.message}`);
    },
  });
};

/**
 * Hook para atualizar um gasto existente.
 */
export const useUpdateGasto = () => {
  const queryClient = useQueryClient();
  return useMutation<Gasto, Error, Gasto>({
    mutationFn: gastoService.updateGasto, // Corrigido para o nome correto da função
    onSuccess: () => {
      toast.success('Gasto atualizado com sucesso!');
      queryClient.invalidateQueries({ queryKey: [GASTOS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ['dashboardData'] });
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar gasto: ${error.message}`);
    },
  });
};

/**
 * Hook para excluir um gasto.
 */
export const useDeleteGasto = () => {
  const queryClient = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: gastoService.deleteGasto, // Corrigido para o nome correto da função
    onSuccess: () => {
      toast.success('Gasto excluído com sucesso!');
      queryClient.invalidateQueries({ queryKey: [GASTOS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ['dashboardData'] });
    },
    onError: (error) => {
      toast.error(`Erro ao excluir gasto: ${error.message}`);
    },
  });
};
