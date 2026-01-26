
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { servicoService, Servico } from '@/services/servicoService';
import { toast } from 'sonner';

// Centralized query keys for Servicos
export const SERVICO_KEYS = {
  all: ['servicos'] as const,
  lists: () => [...SERVICO_KEYS.all, 'list'] as const,
  list: (filters: string) => [...SERVICO_KEYS.lists(), { filters }] as const,
  details: () => [...SERVICO_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...SERVICO_KEYS.details(), id] as const,
};

interface ServicoFilters {
    searchTerm?: string;
}

/**
 * Fetches a list of Servicos with optional filters.
 */
export function useServicos(filters: ServicoFilters = {}) {
  const queryKey = SERVICO_KEYS.list(JSON.stringify(filters));

  return useQuery<Servico[], Error>({
    queryKey: queryKey,
    queryFn: () => servicoService.getAll(filters),
  });
}

/**
 * Fetches the details of a single Servico.
 */
export function useServico(id: string | null | undefined) {
  return useQuery<Servico | null, Error>({
    queryKey: SERVICO_KEYS.detail(id!),
    queryFn: () => (id ? servicoService.getById(id) : null),
    enabled: !!id,
  });
}

/**
 * Creates or updates a Servico.
 */
export function useSaveServico() {
  const queryClient = useQueryClient();

  return useMutation<Servico, Error, Partial<Servico>>({
    mutationFn: (servicoData) => servicoService.save(servicoData),
    onSuccess: (data) => {
      toast.success("Serviço salvo com sucesso!");
      queryClient.invalidateQueries({ queryKey: SERVICO_KEYS.all });
      if (data.id) {
        queryClient.invalidateQueries({ queryKey: SERVICO_KEYS.detail(data.id) });
      }
    },
    onError: (error) => {
      toast.error("Erro ao salvar serviço", { description: error.message });
    },
  });
}

/**
 * Deletes a Servico.
 */
export function useRemoveServico() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => servicoService.remove(id),
    onSuccess: () => {
      toast.success("Serviço removido com sucesso!");
      queryClient.invalidateQueries({ queryKey: SERVICO_KEYS.all });
    },
    onError: (error) => {
      toast.error("Erro ao remover serviço", { description: error.message });
    },
  });
}
