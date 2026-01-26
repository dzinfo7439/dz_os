
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clienteService, Cliente } from '@/services/clienteService';
import { toast } from 'sonner';

// Centralized query keys for Clientes
export const CLIENTE_KEYS = {
  all: ['clientes'] as const,
  lists: () => [...CLIENTE_KEYS.all, 'list'] as const,
  list: (filters: string) => [...CLIENTE_KEYS.lists(), { filters }] as const,
  details: () => [...CLIENTE_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...CLIENTE_KEYS.details(), id] as const,
};

interface ClienteFilters {
  searchTerm?: string;
  searchField?: 'nome' | 'telefone' | 'cpf';
  filterPending?: boolean;
}

/**
 * Fetches a list of Clientes with optional filters.
 */
export function useClientes(filters: ClienteFilters = {}) {
  const queryKey = CLIENTE_KEYS.list(JSON.stringify(filters));

  return useQuery<Cliente[], Error>({
    queryKey: queryKey,
    queryFn: () => clienteService.getAll(filters),
  });
}

/**
 * Fetches the details of a single Cliente.
 */
export function useCliente(id: string | null | undefined) {
  return useQuery<Cliente | null, Error>({
    queryKey: CLIENTE_KEYS.detail(id!),
    queryFn: () => (id ? clienteService.getById(id) : null),
    enabled: !!id,
  });
}

/**
 * Creates or updates a Cliente.
 */
export function useSaveCliente() {
  const queryClient = useQueryClient();

  return useMutation<Cliente, Error, Partial<Cliente>>({
    mutationFn: (clienteData) => clienteService.save(clienteData),
    onSuccess: (data) => {
      toast.success("Cliente salvo com sucesso!");
      queryClient.invalidateQueries({ queryKey: CLIENTE_KEYS.all });
      if (data.id) {
        queryClient.invalidateQueries({ queryKey: CLIENTE_KEYS.detail(data.id) });
      }
    },
    onError: (error) => {
      toast.error("Erro ao salvar cliente", { description: error.message });
    },
  });
}

/**
 * Deletes a Cliente.
 */
export function useRemoveCliente() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => clienteService.remove(id),
    onSuccess: () => {
      toast.success("Cliente removido com sucesso!");
      queryClient.invalidateQueries({ queryKey: CLIENTE_KEYS.all });
    },
    onError: (error) => {
      toast.error("Erro ao remover cliente", { description: error.message });
    },
  });
}
