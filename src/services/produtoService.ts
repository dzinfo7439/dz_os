
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/types/supabase";

// 1. Tipos derivados do arquivo gerado (supabase.ts)
type ProdutoRow = Database['public']['Tables']['produtos']['Row'];
type MarcaRow = Database['public']['Tables']['marcas']['Row'];
export type ProdutoInsert = Database['public']['Tables']['produtos']['Insert'];
export type ProdutoUpdate = Database['public']['Tables']['produtos']['Update'];

// 2. Tipo customizado para incluir a junção com a tabela de marcas
export type Produto = ProdutoRow & {
  marcas: Pick<MarcaRow, 'id' | 'marca'> | null;
};

// 3. Manter a query de SELECT consistente para todas as consultas
const SELECT_QUERY = 'id, created_at, produto, valor, novo, usado, marca_id, marcas(id, marca)';

interface ProdutoFilters {
    searchTerm?: string;
}

const getAll = async (filters: ProdutoFilters = {}): Promise<Produto[]> => {
    let query = supabase
        .from('produtos')
        .select(SELECT_QUERY);

    if (filters.searchTerm) {
        query = query.ilike('produto', `%${filters.searchTerm}%`);
    }

    const { data, error } = await query.order('produto');

    if (error) {
        console.error('Erro ao buscar produtos:', error);
        throw new Error('Não foi possível carregar os produtos.');
    }
    // O cast é necessário pois o TS não infere o tipo de joins complexos via string
    return data as Produto[];
};

const getById = async (id: string): Promise<Produto | null> => {
    const { data, error } = await supabase
        .from('produtos')
        .select(SELECT_QUERY)
        .eq('id', id)
        .single();
    
    if (error) {
        console.error(`Erro ao buscar produto ${id}:`, error);
        throw new Error(error.message);
    }
    return data as Produto;
};

// 4. A função `save` agora usa tipos mais seguros e parciais
const save = async (produtoData: Partial<ProdutoRow>): Promise<Produto> => {
  const { id, ...updateData } = produtoData;
  
  // Garante que o nome do produto exista apenas ao criar um novo (corrigindo o bug)
  if (!id && !updateData.produto) {
      throw new Error('O nome do produto é obrigatório.');
  }

  let response;
  if (id) {
    response = await supabase.from('produtos').update(updateData).eq('id', id).select(SELECT_QUERY).single();
  } else {
    response = await supabase.from('produtos').insert(updateData as ProdutoInsert).select(SELECT_QUERY).single();
  }

  if (response.error) {
      console.error("Erro ao salvar produto:", response.error);
      throw new Error(response.error.message);
  }
  return response.data as Produto;
};

const remove = async (id: string): Promise<void> => {
    const { error } = await supabase.from('produtos').delete().eq('id', id);
    if (error) {
        if (error.code === '23503') { // Foreign key violation
            throw new Error("Ação Bloqueada: Este produto está sendo utilizado em Ordens de Serviço.");
        }
        console.error("Erro ao remover produto:", error);
        throw new Error(error.message);
    }
};

export const produtoService = {
    getAll,
    getById,
    save,
    remove,
};
