
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/types/supabase";

// 1. Tipos derivados do arquivo gerado (supabase.ts)
export type Servico = Database['public']['Tables']['servicos']['Row'];
type ServicoInsert = Database['public']['Tables']['servicos']['Insert'];

const SELECT_QUERY = 'id, created_at, servico, valor, descricao, categoria, ativo';

interface ServicoFilters {
    searchTerm?: string;
}

interface GetPagedServicosFilters {
    searchTerm?: string;
    pageNumber: number;
    pageSize: number;
}

const getAll = async (filters: ServicoFilters = {}): Promise<Servico[]> => {
    let query = supabase
        .from('servicos')
        .select(SELECT_QUERY);

    if (filters.searchTerm) {
        query = query.ilike('servico', `%${filters.searchTerm}%`);
    }

    const { data, error } = await query.order('servico', { ascending: true });
    if (error) throw new Error(error.message);
    return data || [];
};

const getPaged = async ({ searchTerm, pageNumber, pageSize }: GetPagedServicosFilters): Promise<Servico[]> => {
    let query = supabase
        .from('servicos')
        .select(SELECT_QUERY);

    if (searchTerm) {
        query = query.ilike('servico', `%${searchTerm}%`);
    }

    const startIndex = (pageNumber - 1) * pageSize;
    const endIndex = startIndex + pageSize - 1;

    query = query.range(startIndex, endIndex).order('servico', { ascending: true });

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
};

const getServicosCount = async (searchTerm?: string): Promise<number> => {
    let query = supabase
        .from('servicos')
        .select('id', { count: 'exact', head: true });

    if (searchTerm) {
        query = query.ilike('servico', `%${searchTerm}%`);
    }

    const { error, count } = await query;

    if (error) {
        console.error('Error counting servicos:', error);
        throw new Error(error.message);
    }
    return count || 0;
};

const getById = async (id: string): Promise<Servico | null> => {
    const { data, error } = await supabase
        .from('servicos')
        .select(SELECT_QUERY)
        .eq('id', id)
        .single();
    
    if (error) {
        console.error(`Erro ao buscar serviço ${id}:`, error);
        throw new Error(error.message);
    }
    return data;
};

const save = async (servicoData: Partial<Servico>): Promise<Servico> => {
    const { id, ...updateData } = servicoData;

    if (!id && !updateData.servico) {
        throw new Error("O nome do serviço é obrigatório.");
    }

    let response;
    if (id) {
        response = await supabase.from('servicos').update(updateData).eq('id', id).select(SELECT_QUERY).single();
    } else {
        response = await supabase.from('servicos').insert(updateData as ServicoInsert).select(SELECT_QUERY).single();
    }

    if (response.error) throw new Error(response.error.message);
    return response.data;
};

const remove = async (id: string): Promise<void> => {
    const { error } = await supabase.from('servicos').delete().eq('id', id);
    if (error) {
        if (error.code === '23503') {
            throw new Error("Ação Bloqueada: Este serviço não pode ser removido pois está em uso.");
        }
        throw new Error(error.message);
    }
};

export const servicoService = {
    getAll,
    getPaged,
    getServicosCount,
    getById,
    save,
    remove,
}
