
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { marcaService, Marca } from '@/services/marcaService';
import { toast } from 'sonner';

// Centralized query keys for Marcas
export const MARCA_KEYS = {
  all: ['marcas'] as const,
  lists: () => [...MARCA_KEYS.all, 'list'] as const,
  list: (filters: string) => [...MARCA_KEYS.lists(), { filters }] as const,
  details: () => [...MARCA_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...MARCA_KEYS.details(), id] as const,
};

interface MarcaFilters {
    searchTerm?: string;
}

/**
 * Fetches a list of Marcas with optional filters.
 */
export function useMarcas(filters: MarcaFilters = {}) {
  const queryKey = MARCA_KEYS.list(JSON.stringify(filters));

  return useQuery<Marca[], Error>({
    queryKey: queryKey,
    queryFn: () => marcaService.getAll(filters),
  });
}

/**
 * Fetches the details of a single Marca.
 */
export function useMarca(id: string | null | undefined) {
  return useQuery<Marca | null, Error>({
    queryKey: MARCA_KEYS.detail(id!),
    queryFn: () => (id ? marcaService.getById(id) : null),
    enabled: !!id,
  });
}

/**
 * Creates or updates a Marca.
 */
export function useSaveMarca() {
  const queryClient = useQueryClient();

  return useMutation<Marca, Error, Partial<Marca>>({
    mutationFn: (marcaData) => marcaService.save(marcaData),
    onSuccess: (data) => {
      toast.success("Marca salva com sucesso!");
      queryClient.invalidateQueries({ queryKey: MARCA_KEYS.all });
      if (data.id) {
        queryClient.invalidateQueries({ queryKey: MARCA_KEYS.detail(data.id) });
      }
    },
    onError: (error) => {
      toast.error("Erro ao salvar marca", { description: error.message });
    },
  });
}

/**
 * Deletes a Marca.
 */
export function useRemoveMarca() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => marcaService.remove(id),
    onSuccess: () => {
      toast.success("Marca removida com sucesso!");
      queryClient.invalidateQueries({ queryKey: MARCA_KEYS.all });
    },
    onError: (error) => {
      toast.error("Erro ao remover marca", { description: error.message });
    },
  });
}
