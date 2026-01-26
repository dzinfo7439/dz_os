
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordemServicoService, OrdemServico, OrdemServicoComJoins, DarBaixaPayload } from '@/services/ordemServicoService';
import { toast } from 'sonner';

// Centralized query keys for Ordens de Serviço
export const ORDEM_SERVICO_KEYS = {
  all: ['ordensServico'] as const,
  lists: () => [...ORDEM_SERVICO_KEYS.all, 'list'] as const,
  list: (filters: string) => [...ORDEM_SERVICO_KEYS.lists(), { filters }] as const,
  details: () => [...ORDEM_SERVICO_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...ORDEM_SERVICO_KEYS.details(), id] as const,
};

interface OrdemServicoFilter {
  searchTerm?: string;
  statusId?: string;
  startDate?: string;
  endDate?: string;
}

/**
 * Fetches a list of Ordens de Serviço with optional filters.
 */
export function useOrdensServico(filters: OrdemServicoFilter = {}) {
  const queryKey = ORDEM_SERVICO_KEYS.list(JSON.stringify(filters));

  return useQuery<OrdemServicoComJoins[], Error>({
    queryKey: queryKey,
    queryFn: () => ordemServicoService.getAll(filters),
  });
}

/**
 * Fetches the details of a single Ordem de Serviço.
 */
export function useOrdemServico(id: string | null | undefined) {
  return useQuery<OrdemServicoComJoins | null, Error>({
    queryKey: ORDEM_SERVICO_KEYS.detail(id!),
    queryFn: () => (id ? ordemServicoService.getById(id) : null),
    enabled: !!id,
  });
}

/**
 * Creates or updates an Ordem de Serviço.
 */
export function useSaveOrdemServico() {
  const queryClient = useQueryClient();

  return useMutation<OrdemServico, Error, Partial<OrdemServico>>({
    mutationFn: (osData) => ordemServicoService.save(osData),
    onSuccess: (data) => {
      toast.success("Ordem de Serviço salva com sucesso!");
      queryClient.invalidateQueries({ queryKey: ORDEM_SERVICO_KEYS.all });
      // Also invalidate the specific detail query if it exists
      if (data.id) {
        queryClient.invalidateQueries({ queryKey: ORDEM_SERVICO_KEYS.detail(data.id) });
      }
    },
    onError: (error) => {
      toast.error("Erro ao salvar Ordem de Serviço", { description: error.message });
    },
  });
}

/**
 * Deletes an Ordem de Serviço.
 */
export function useRemoveOrdemServico() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => ordemServicoService.remove(id),
    onSuccess: () => {
      toast.success("Ordem de Serviço removida com sucesso!");
      queryClient.invalidateQueries({ queryKey: ORDEM_SERVICO_KEYS.all });
    },
    onError: (error) => {
      toast.error("Erro ao remover Ordem de Serviço", { description: error.message });
    },
  });
}

/**
 * Updates the status of an Ordem de Serviço.
 */
export function useUpdateStatusOrdemServico() {
  const queryClient = useQueryClient();

  return useMutation<OrdemServico, Error, { id: string; novoStatusId: string }>({
    mutationFn: ({ id, novoStatusId }) => ordemServicoService.updateStatus(id, novoStatusId),
    onSuccess: (_, variables) => {
      toast.success("Status da OS atualizado!");
      queryClient.invalidateQueries({ queryKey: ORDEM_SERVICO_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ORDEM_SERVICO_KEYS.detail(variables.id) });
    },
    onError: (error) => {
      toast.error("Erro ao atualizar status", { description: error.message });
    },
  });
}

/**
 * Handles the payment (baixa) of an Ordem de Serviço.
 */
export function useDarBaixaOrdemServico() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, DarBaixaPayload>({
    mutationFn: (payload) => ordemServicoService.darBaixa(payload),
    onSuccess: (_, variables) => {
      toast.success("Pagamento registrado com sucesso!");
      queryClient.invalidateQueries({ queryKey: ORDEM_SERVICO_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ORDEM_SERVICO_KEYS.detail(variables.ordem_id) });
    },
    onError: (error) => {
      toast.error("Erro ao registrar pagamento", { description: error.message });
    },
  });
}
