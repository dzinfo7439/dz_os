
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { produtoService, Produto } from '@/services/produtoService';
import { toast } from 'sonner';

// Centralized query keys for Produtos
export const PRODUTO_KEYS = {
  all: ['produtos'] as const,
  lists: () => [...PRODUTO_KEYS.all, 'list'] as const,
  list: (filters: string) => [...PRODUTO_KEYS.lists(), { filters }] as const,
  details: () => [...PRODUTO_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...PRODUTO_KEYS.details(), id] as const,
};

interface ProdutoFilters {
    searchTerm?: string;
}

/**
 * Fetches a list of Produtos with optional filters.
 */
export function useProdutos(filters: ProdutoFilters = {}) {
  const queryKey = PRODUTO_KEYS.list(JSON.stringify(filters));

  return useQuery<Produto[], Error>({
    queryKey: queryKey,
    queryFn: () => produtoService.getAll(filters),
  });
}

/**
 * Fetches the details of a single Produto.
 */
export function useProduto(id: string | null | undefined) {
  return useQuery<Produto | null, Error>({
    queryKey: PRODUTO_KEYS.detail(id!),
    queryFn: () => (id ? produtoService.getById(id) : null),
    enabled: !!id,
  });
}

/**
 * Creates or updates a Produto.
 */
export function useSaveProduto() {
  const queryClient = useQueryClient();

  return useMutation<Produto, Error, Partial<Produto>>({
    mutationFn: (produtoData) => produtoService.save(produtoData),
    onSuccess: (data) => {
      toast.success("Produto salvo com sucesso!");
      queryClient.invalidateQueries({ queryKey: PRODUTO_KEYS.all });
      if (data.id) {
        queryClient.invalidateQueries({ queryKey: PRODUTO_KEYS.detail(data.id) });
      }
    },
    onError: (error) => {
      toast.error("Erro ao salvar produto", { description: error.message });
    },
  });
}

/**
 * Deletes a Produto.
 */
export function useRemoveProduto() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => produtoService.remove(id),
    onSuccess: () => {
      toast.success("Produto removido com sucesso!");
      queryClient.invalidateQueries({ queryKey: PRODUTO_KEYS.all });
    },
    onError: (error) => {
      toast.error("Erro ao remover produto", { description: error.message });
    },
  });
}
