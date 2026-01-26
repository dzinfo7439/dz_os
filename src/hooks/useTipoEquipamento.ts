
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tipoEquipamentoService, TipoEquipamento } from '@/services/tipoEquipamentoService';
import { toast } from 'sonner';

// Centralized query keys for Tipos de Equipamentos
export const TIPO_EQUIPAMENTO_KEYS = {
  all: ['tiposEquipamentos'] as const,
  lists: () => [...TIPO_EQUIPAMENTO_KEYS.all, 'list'] as const,
  list: (filters: string) => [...TIPO_EQUIPAMENTO_KEYS.lists(), { filters }] as const,
};

interface TipoEquipamentoFilters {
    searchTerm?: string;
}

/**
 * Fetches a list of Tipos de Equipamentos with optional filters.
 */
export function useTiposEquipamentos(filters: TipoEquipamentoFilters = {}) {
  const queryKey = TIPO_EQUIPAMENTO_KEYS.list(JSON.stringify(filters));

  return useQuery<TipoEquipamento[], Error>({
    queryKey: queryKey,
    queryFn: () => tipoEquipamentoService.getAll(filters),
  });
}

/**
 * Creates or updates a Tipo de Equipamento.
 */
export function useSaveTipoEquipamento() {
  const queryClient = useQueryClient();

  return useMutation<TipoEquipamento, Error, Partial<TipoEquipamento>>({
    mutationFn: (data) => tipoEquipamentoService.save(data),
    onSuccess: () => {
      toast.success("Tipo de equipamento salvo com sucesso!");
      queryClient.invalidateQueries({ queryKey: TIPO_EQUIPAMENTO_KEYS.all });
    },
    onError: (error) => {
      toast.error("Erro ao salvar", { description: error.message });
    },
  });
}

/**
 * Deletes a Tipo de Equipamento.
 */
export function useRemoveTipoEquipamento() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => tipoEquipamentoService.remove(id),
    onSuccess: () => {
      toast.success("Tipo de equipamento removido com sucesso!");
      queryClient.invalidateQueries({ queryKey: TIPO_EQUIPAMENTO_KEYS.all });
    },
    onError: (error) => {
      toast.error("Erro ao remover", { description: error.message });
    },
  });
}
