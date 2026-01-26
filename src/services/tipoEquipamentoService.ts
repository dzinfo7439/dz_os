
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/types/supabase";

// 1. Tipos derivados do arquivo gerado (supabase.ts)
export type TipoEquipamento = Database['public']['Tables']['tipos_equipamentos']['Row'];
type TipoEquipamentoInsert = Database['public']['Tables']['tipos_equipamentos']['Insert'];

interface EquipamentoFilters {
    searchTerm?: string;
}

const getAll = async (filters: EquipamentoFilters = {}): Promise<TipoEquipamento[]> => {
    let query = supabase.from('tipos_equipamentos').select('*'); // Selecionar todas as colunas

    if (filters.searchTerm) {
        query = query.ilike('tipo', `%${filters.searchTerm}%`);
    }

    const { data, error } = await query.order('tipo', { ascending: true });

    if (error) {
        console.error("Erro ao buscar tipos de equipamentos:", error);
        throw new Error(error.message);
    }
    return data || [];
};

const save = async (data: Partial<TipoEquipamento>): Promise<TipoEquipamento> => {
    const { id, ...updateData } = data;

    if (!id && (!updateData.tipo || updateData.tipo.trim() === '')) {
        throw new Error("O nome do tipo de equipamento é obrigatório.");
    }

    const response = id
        ? await supabase.from('tipos_equipamentos').update(updateData).eq('id', id).select().single()
        : await supabase.from('tipos_equipamentos').insert(updateData as TipoEquipamentoInsert).select().single();

    if (response.error) {
        console.error("Erro ao salvar tipo de equipamento:", response.error);
        throw new Error(response.error.message);
    }
    return response.data;
};

const remove = async (id: string): Promise<void> => {
    const { error } = await supabase.from('tipos_equipamentos').delete().eq('id', id);
    if (error) {
        if (error.code === '23503') { 
            throw new Error("Ação Bloqueada: Este tipo de equipamento está vinculado a um ou mais equipamentos e não pode ser removido.");
        }
        console.error("Erro ao remover tipo de equipamento:", error);
        throw new Error(error.message);
    }
};

export const tipoEquipamentoService = {
    getAll,
    save,
    remove,
};
